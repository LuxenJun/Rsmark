// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

// Only probe directory access. Loading entries belongs to the file tree.
#[tauri::command]
async fn check_directory(
    window: tauri::Window,
    path: std::path::PathBuf,
) -> Result<(), &'static str> {
    use tauri_plugin_fs::FsExt;

    if window.label() != "main" || !window.fs_scope().is_allowed(&path) {
        return Err("denied");
    }
    std::fs::read_dir(path)
        .map(drop)
        .map_err(|error| match error.kind() {
            std::io::ErrorKind::PermissionDenied => "denied",
            std::io::ErrorKind::NotFound => "missing",
            _ => "unavailable",
        })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet, check_directory])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
