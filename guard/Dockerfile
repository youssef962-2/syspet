# guard/Dockerfile - the guard dog container (owner: Nadeen)
FROM alpine:3.20

# bash + GNU tools (date, sha256sum) + ss (iproute2) + grep and awk, so the scripts work like on Ubuntu
RUN apk add --no-cache bash coreutils iproute2 grep gawk tzdata
ENV TZ=Africa/Cairo
# a normal user, not root (uid 1000 = the same number the collector uses, so both can write the shared volume)
RUN adduser -D -u 1000 syspet

# the scripts go in /app/guard, so "../data" is /app/data, where compose mounts the shared volume
WORKDIR /app/guard
COPY *.sh ./
COPY watched ./watched
RUN mkdir -p /app/data && chown syspet /app/data && chmod +x /app/guard/*.sh

USER syspet
CMD ["/app/guard/guard.sh"]
