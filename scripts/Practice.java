import java.io.*;
import java.nio.file.*;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.*;

class Practice {
    private static final boolean WINDOWS=File.separatorChar=='\\';
    private static final Map<String,String> env=new HashMap<>();
    private static final Path home=Path.of(System.getProperty("user.home"),".referral-network");

    private static void run(String... command) throws Exception {
        var args=new ArrayList<String>();
        if (WINDOWS && (command[0].equals("npm") || command[0].equals("./mvnw"))) {
            args.addAll(List.of("cmd.exe","/d","/c"));
            command[0]=command[0].equals("npm") ? "npm.cmd" : "mvnw.cmd";
        }
        args.addAll(List.of(command));
        var builder=new ProcessBuilder(args).inheritIO();
        var vars=builder.environment();
        vars.keySet().removeIf(k->k.toUpperCase(Locale.ROOT).matches(
            "(SPRING|PILOT|COMPOSE|SERVER|JUDGE|MYSQL|MAILPIT|PRACTICE)_.*"));
        vars.putAll(env);
        int result=builder.start().waitFor();
        if (result!=0) throw new IOException(command[0]+" failed. See the output above.");
    }

    private static void create(Path path,String content) throws IOException {
        if (WINDOWS) Files.createFile(path);
        else Files.createFile(path,PosixFilePermissions.asFileAttribute(PosixFilePermissions.fromString("rw-------")));
        Files.writeString(path,content);
    }

    public static void main(String[] args) throws Exception {
        if (args.length>1 || args.length==1 && !Set.of("stop","build","fresh").contains(args[0]))
            throw new IllegalArgumentException("Use java scripts/Practice.java [build|stop|fresh]");
        if (!Files.isRegularFile(Path.of("compose.practice.yaml")))
            throw new IOException("Start from the Referral Network checkout.");
        var context=new ProcessBuilder("docker","context","inspect","--format","{{.Endpoints.docker.Host}}").start();
        String endpoint=new String(context.getInputStream().readAllBytes()).trim();
        if (context.waitFor()!=0 || System.getenv("DOCKER_HOST")!=null ||
            !(endpoint.startsWith("unix://") || endpoint.startsWith("npipe://")))
            throw new IOException("Use a local Docker Desktop context without DOCKER_HOST.");
        Files.createDirectories(home);
        Path keys=home.resolve("practice-db.txt");
        Path logins=home.resolve("practice-logins.txt");
        if (!Files.exists(keys) && !Files.exists(logins)) {
            create(keys,UUID.randomUUID()+"\n"+UUID.randomUUID()+"\n"+UUID.randomUUID()+"\n");
        }
        var values=Files.readAllLines(keys);
        if (values.size()!=3) throw new IOException("Check the practice credentials file.");
        String sheet="Shared local test password: "+values.get(2)+"\n\n"+Files.readString(Path.of("docs/practice-accounts.txt"));
        if (!Files.exists(logins)) create(logins,sheet);
        else Files.writeString(logins,sheet);
        env.put("PRACTICE_DB_PASS",values.get(0));
        env.put("PRACTICE_ROOT_PASS",values.get(1));
        boolean stop=args.length==1 && args[0].equals("stop");
        Path current=home.resolve("practice-project.txt");
        String project=Files.exists(current)?Files.readString(current).trim():"referral-practice";
        if (!project.matches("referral-practice(-[0-9]+)?"))throw new IOException("Invalid practice project.");
        boolean fresh=args.length==1 && args[0].equals("fresh");
        if (stop || fresh) {
            run("docker","compose","-p",project,"-f","compose.practice.yaml","stop");
            if(stop)return;
            System.out.println("Previous practice project kept: "+project);
            project="referral-practice-"+System.currentTimeMillis();
            Files.writeString(current,project);
        }
        if ((args.length==1 && args[0].equals("build")) || !Files.isRegularFile(Path.of("frontend/dist/index.html"))) {
            run("npm","--prefix","frontend","ci");
            run("npm","--prefix","frontend","run","build");
        }
        run("docker","compose","-p",project,"-f","compose.practice.yaml","up","-d","--wait");
        env.put("SPRING_PROFILES_ACTIVE","members,practice,mailpit");
        env.put("SPRING_DATASOURCE_URL","jdbc:mysql://127.0.0.1:3316/referral_practice");
        env.put("SPRING_DATASOURCE_USERNAME","practice_app");
        env.put("SPRING_DATASOURCE_PASSWORD",values.get(0));
        env.put("PRACTICE_LOGIN",values.get(2));
        env.put("SERVER_PORT","3016");
        env.put("SERVER_ADDRESS","127.0.0.1");
        env.put("SERVER_SERVLET_SESSION_COOKIE_NAME","PRACTICE_SESSION");
        env.put("MAILPIT_SMTP_PORT","1026");
        System.out.println("Use http://127.0.0.1:3016/login after startup. Test logins saved to "+logins);
        run("./mvnw","spring-boot:test-run");
    }
}
