# web/Dockerfile - serves the SysPet page on port 8080 (owner: Youssef)
# busybox is tiny and has a small web server (httpd) built in.
FROM busybox:1.36

# a normal user, not root. uid 1000 = the same user as the collector, so they share the data volume.
RUN adduser -D -u 1000 syspet

# only the page files (not web/preview/, the design mockups)
WORKDIR /www
COPY index.html style.css httpd.conf ./
COPY js ./js
COPY sounds ./sounds

USER syspet
EXPOSE 8080
# -f: stay in the foreground   -p: port   -h: the folder to serve   -c: file types (MIME)
CMD ["httpd", "-f", "-p", "8080", "-h", "/www", "-c", "/www/httpd.conf"]
