FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:856db4bb580bcae43603aeba041fb63ed778add6d65a48a09dcdf6005a271b2c

COPY package.json /app/package.json
COPY src /app/src

WORKDIR /app

ENV HOST=0.0.0.0 \
    PORT=3000

EXPOSE 3000

USER 65532:65532

CMD ["src/server.ts"]
