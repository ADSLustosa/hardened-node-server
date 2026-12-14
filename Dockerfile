FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:98f3e55809fbef854a14bbcfc7a83e70906ff818643b60ff1c997a1c9ff49ac9

COPY package.json /app/package.json
COPY src /app/src

WORKDIR /app

ENV HOST=0.0.0.0 \
    PORT=3000

EXPOSE 3000

USER 65532:65532

CMD ["src/server.ts"]
