FROM rust:1.85-slim AS builder
WORKDIR /app
COPY Cargo.toml ./
COPY src ./src
COPY static ./static
RUN cargo build --release

FROM debian:bookworm-slim
WORKDIR /app
COPY --from=builder /app/target/release/habitflow-site /usr/local/bin/habitflow-site
ENV PORT=3000
EXPOSE 3000
CMD ["habitflow-site"]
