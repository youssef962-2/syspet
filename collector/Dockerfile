# collector/Dockerfile - the senses container (owner: Raghad)
FROM alpine:3.20

# bash + GNU tools (date, df, cut) so the script works exactly like on my Ubuntu
RUN apk add --no-cache bash coreutils tzdata
ENV TZ=Africa/Cairo

# a normal user, not root (uid 1000 = the same number as my Ubuntu user)
RUN adduser -D -u 1000 syspet

WORKDIR /app
COPY collect.sh /app/collect.sh
RUN mkdir -p /app/data && chown syspet /app/data && chmod +x /app/collect.sh

USER syspet
CMD ["/app/collect.sh"]
