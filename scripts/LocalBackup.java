import java.nio.file.*;
import java.nio.file.attribute.PosixFilePermissions;
import java.io.*;
import java.security.*;
import java.util.HexFormat;
import java.util.zip.*;

// Avoid PowerShell's text conversion of binary command output.
class LocalBackup {
    private static String output(String... command) throws Exception {
        Process p=new ProcessBuilder(command).redirectError(ProcessBuilder.Redirect.INHERIT).start();
        String value=new String(p.getInputStream().readAllBytes()).trim();
        if (p.waitFor()!=0 || value.isBlank()) throw new IOException("Check Docker Desktop and the running local db service.");
        return value;
    }

    public static void main(String[] args) throws Exception {
        String host=output("docker","context","inspect","--format","{{.Endpoints.docker.Host}}");
        if (System.getenv("DOCKER_HOST")!=null || !(host.startsWith("npipe://") || host.startsWith("unix://")))
            throw new IOException("Use the local Docker Desktop context.");
        String id=output("docker","compose","-f","compose.yaml","ps","-q","db");
        String volume=output("docker","inspect","-f",
            "{{range .Mounts}}{{if eq .Destination \"/var/lib/mysql\"}}{{.Name}}{{end}}{{end}}",id);
        if(!volume.endsWith("_demo-db")) throw new IOException("Expected the local demo-db volume. No dump made.");

        Path dir=Path.of(System.getProperty("user.home"),".referral-network","backups");
        Files.createDirectories(dir);
        Path file=dir.resolve("referral_demo-"+System.currentTimeMillis()+".sql.gz");
        Path temp=dir.resolve(file.getFileName()+".incomplete");
        if (File.separatorChar=='\\') Files.createFile(temp);
        else Files.createFile(temp,PosixFilePermissions.asFileAttribute(PosixFilePermissions.fromString("rw-------")));
        Process p=new ProcessBuilder("docker","exec",id,"sh","-c",
            "MYSQL_PWD=\"$MYSQL_ROOT_PASSWORD\" exec mysqldump -uroot --single-transaction --quick --hex-blob --no-tablespaces --databases referral_demo")
            .redirectError(ProcessBuilder.Redirect.INHERIT).start();
        MessageDigest digest=MessageDigest.getInstance("SHA-256");
        long bytes;
        try(var in=p.getInputStream();var out=new GZIPOutputStream(new DigestOutputStream(Files.newOutputStream(temp),digest))) {
            bytes=in.transferTo(out);
        }
        if(p.waitFor()!=0 || bytes==0)throw new IOException("Dump incomplete. Do not upgrade.");
        try(var check=new GZIPInputStream(Files.newInputStream(temp))) {
            if(check.transferTo(OutputStream.nullOutputStream())!=bytes)throw new IOException("Backup size mismatch.");
        }
        Files.move(temp,file);
        Files.writeString(dir.resolve(file.getFileName()+".sha256"),HexFormat.of().formatHex(digest.digest())+"  "+file.getFileName()+"\n");
        System.out.println("Compressed backup and checksum saved: "+file);
    }
}
