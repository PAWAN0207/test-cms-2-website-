use axum::{
    Router,
    http::{StatusCode, header},
    response::Response,
    routing::get,
};
use std::net::SocketAddr;

const HOME: &str = include_str!("../static/index.html");
const INSIGHTS: &str = include_str!("../static/insights.html");
const CSS: &str = include_str!("../static/style.css");
const JS: &str = include_str!("../static/app.js");

fn asset(content_type: &'static str, body: &'static str) -> Response {
    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, content_type)
        .body(body.into())
        .expect("valid response")
}
async fn home() -> Response {
    asset("text/html; charset=utf-8", HOME)
}
async fn insights() -> Response {
    asset("text/html; charset=utf-8", INSIGHTS)
}
async fn css() -> Response {
    asset("text/css; charset=utf-8", CSS)
}
async fn js() -> Response {
    asset("text/javascript; charset=utf-8", JS)
}
async fn not_found() -> (StatusCode, &'static str) {
    (
        StatusCode::NOT_FOUND,
        "Page not found — <a href='/'>go home</a>",
    )
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/", get(home))
        .route("/insights", get(insights))
        .route("/style.css", get(css))
        .route("/app.js", get(js))
        .fallback(not_found);
    let port = std::env::var("PORT")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(3000);
    let address = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .expect("could not bind server");
    println!("HabitFlow is running at http://localhost:{port}");
    axum::serve(listener, app).await.expect("server failed");
}
