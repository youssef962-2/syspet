# brain/Dockerfile - the brain container (owner: Nadeen)
FROM alpine:3.20

# bash + GNU tools (date, head, tail) + gawk, so the scripts work like on Ubuntu; tzdata for Cairo time
RUN apk add --no-cache bash coreutils gawk tzdata
ENV TZ=Africa/Cairo

# a normal user, not root (uid 1000 = the same number the collector and the guard dog use)
RUN adduser -D -u 1000 syspet

# the scripts go in /app/brain, so "../data" is /app/data, where compose mounts the shared volume
WORKDIR /app/brain
COPY *.sh ./
RUN mkdir -p /app/data && chown syspet /app/data && chmod +x /app/brain/*.sh

USER syspet
CMD ["/app/brain/brain.sh"]
