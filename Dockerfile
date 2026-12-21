FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:1999add58ac3e8267655ac284abb7a518edd4bc39c2d41fa77beb50844421661

COPY package.json /app/package.json
COPY src /app/src

WORKDIR /app

ENV HOST=0.0.0.0 \
    PORT=3000

EXPOSE 3000

USER 65532:65532

CMD ["src/server.ts"]
