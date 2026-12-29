package com.referralnetwork.identity;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
@Profile("members")
class PdfScanner {
    // Local clamd INSTREAM. No temporary files, filenames or third-party upload.
    void scan(byte[] pdf) {
        try (Socket socket=new Socket()) {
            socket.connect(new InetSocketAddress("127.0.0.1",3310),1500);
            socket.setSoTimeout(10000);
            var out=new DataOutputStream(socket.getOutputStream());
            out.writeBytes("nINSTREAM\n");
            out.writeInt(pdf.length);
            out.write(pdf);
            out.writeInt(0);
            out.flush();
            String result=new BufferedReader(new InputStreamReader(socket.getInputStream(),StandardCharsets.US_ASCII)).readLine();
            if (result!=null && result.endsWith(" FOUND"))
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT);
            if (!"stream: OK".equals(result)) throw new IOException();
        } catch (IOException error) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}
