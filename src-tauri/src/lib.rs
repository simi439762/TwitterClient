use base64::{engine::general_purpose, Engine as _};
use std::fs;
use std::path::PathBuf;
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons};
use tauri_plugin_opener::OpenerExt;

const GITHUB_USER: &str = "simi439762";
const GITHUB_REPO_NAME: &str = "TwitterClient";

#[cfg(target_os = "windows")]
use windows::Win32::{
    Foundation::CloseHandle,
    System::{
        Diagnostics::ToolHelp::{
            CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W,
            TH32CS_SNAPPROCESS,
        },
        ProcessStatus::EmptyWorkingSet,
        Threading::{GetCurrentProcess, OpenProcess, PROCESS_QUERY_INFORMATION, PROCESS_SET_QUOTA},
    },
};

#[cfg(target_os = "windows")]
fn trim_all_webview_memory() {
    unsafe {
        let _ = EmptyWorkingSet(GetCurrentProcess());

        if let Ok(snapshot) = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) {
            let mut entry = PROCESSENTRY32W {
                dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32,
                ..Default::default()
            };

            if Process32FirstW(snapshot, &mut entry).is_ok() {
                loop {
                    let exe_name = String::from_utf16_lossy(
                        &entry.szExeFile[..entry
                            .szExeFile
                            .iter()
                            .position(|&c| c == 0)
                            .unwrap_or(entry.szExeFile.len())],
                    );

                    if exe_name.eq_ignore_ascii_case("msedgewebview2.exe") {
                        if let Ok(proc_handle) = OpenProcess(
                            PROCESS_QUERY_INFORMATION | PROCESS_SET_QUOTA,
                            false,
                            entry.th32ProcessID,
                        ) {
                            let _ = EmptyWorkingSet(proc_handle);
                            let _ = CloseHandle(proc_handle);
                        }
                    }

                    if Process32NextW(snapshot, &mut entry).is_err() {
                        break;
                    }
                }
            }
            let _ = CloseHandle(snapshot);
        }
    }
}

fn get_themes_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let base_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let themes_dir = base_dir.join("themes");
    if !themes_dir.exists() {
        fs::create_dir_all(&themes_dir).map_err(|e| e.to_string())?;
    }

      let sample_path = themes_dir.join("sample-custom.css");
    if !sample_path.exists() {
                let sample_css = r#"/* TwitterClient カスタムテーマ サンプル（同じフォルダに bg.png を置くと背景画像になります） */
body {
  background-image: linear-gradient(rgba(0, 0, 0, 0.68), rgba(0, 0, 0, 0.68)), url("bg.png") !important;
  background-size: cover !important;
  background-position: center center !important;
  background-attachment: fixed !important;
  background-repeat: no-repeat !important;
  background-color: #0f1419 !important;
  color: #f7f9f9 !important;
}

html,
#react-root,
main,
[style*="background-color: rgb(0, 0, 0)"],
[style*="background-color: rgb(21, 32, 43)"],
[style*="background-color: rgb(255, 255, 255)"] {
  background-color: transparent !important;
}

[data-testid="primaryColumn"],
header[role="banner"],
[role="tablist"],
nav[aria-live="polite"],
[data-testid="ScrollSnap-List"] {
  background-color: rgba(15, 20, 25, 0.82) !important;
  backdrop-filter: blur(8px) !important;
}

[style*="background-color: rgba(0, 0, 0, 0.65)"],
[style*="background-color: rgba(21, 32, 43, 0.75)"],
[style*="background-color: rgba(255, 255, 255, 0.85)"] {
  background-color: rgba(15, 20, 25, 0.88) !important;
}

[data-testid="sidebarColumn"] section,
[data-testid="sidebarColumn"] [role="region"],
form[role="search"] > div,
[style*="background-color: rgb(22, 24, 28)"],
[style*="background-color: rgb(30, 39, 50)"],
[style*="background-color: rgb(247, 249, 249)"] {
  background-color: rgba(15, 20, 25, 0.85) !important;
  backdrop-filter: blur(8px) !important;
  border-color: rgba(255, 255, 255, 0.15) !important;
}

[style*="border-color: rgb(47, 51, 54)"],
[style*="border-color: rgb(56, 68, 77)"],
[style*="border-color: rgb(239, 243, 244)"] {
  border-color: rgba(255, 255, 255, 0.14) !important;
}

[data-testid="primaryColumn"] span,
[data-testid="primaryColumn"] p,
[data-testid="primaryColumn"] div[dir="auto"],
header[role="banner"] span {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
}

:fullscreen,
:-webkit-full-screen {
  background-color: #000000 !important;
  background-image: none !important;
  backdrop-filter: none !important;
}"#;

        let _ = fs::write(sample_path, sample_css);
    }

    Ok(themes_dir)
}

#[tauri::command]
fn set_webview_zoom(webview: tauri::Webview, scale: f64) -> Result<(), String> {
    webview.set_zoom(scale).map_err(|e| e.to_string())
}

#[tauri::command]
fn list_custom_themes(app: tauri::AppHandle) -> Result<Vec<String>, String> {
    let dir = get_themes_dir(&app)?;
    let mut files = Vec::new();
    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_file() {
                if let Some(ext) = path.extension() {
                    if ext.eq_ignore_ascii_case("css") {
                        if let Some(name) = path.file_name().and_then(|n| n.to_str()) {
                            files.push(name.to_string());
                        }
                    }
                }
            }
        }
    }
    files.sort();
    Ok(files)
}

#[tauri::command]
fn load_custom_theme(app: tauri::AppHandle, filename: String) -> Result<String, String> {
    if filename.contains("..") || filename.contains('/') || filename.contains('\\') {
        return Err("Invalid filename".to_string());
    }
    let dir = get_themes_dir(&app)?;
    let target = dir.join(&filename);
    let mut css = fs::read_to_string(&target).map_err(|e| e.to_string())?;

    if let Ok(entries) = fs::read_dir(&dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if !path.is_file() {
                continue;
            }
            let Some(name) = path.file_name().and_then(|n| n.to_str()) else {
                continue;
            };
            let ext = path
                .extension()
                .and_then(|e| e.to_str())
                .unwrap_or("")
                .to_lowercase();

            let mime = match ext.as_str() {
                "png" => "image/png",
                "jpg" | "jpeg" => "image/jpeg",
                "webp" => "image/webp",
                "gif" => "image/gif",
                _ => continue,
            };

            if css.contains(name) {
                if let Ok(bytes) = fs::read(&path) {
                    let b64 = general_purpose::STANDARD.encode(bytes);
                    let data_url = format!("data:{};base64,{}", mime, b64);
                    css = css.replace(name, &data_url);
                }
            }
        }
    }

    Ok(css)
}

#[tauri::command]
fn open_themes_folder(app: tauri::AppHandle) -> Result<String, String> {
    let dir = get_themes_dir(&app)?;
    let path_str = dir.to_string_lossy().to_string();

    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }

    #[cfg(not(target_os = "windows"))]
    {
        app.opener()
            .open_path(&path_str, None::<&str>)
            .map_err(|e| e.to_string())?;
    }

    Ok(path_str)
}

fn is_internal_url(url: &tauri::Url) -> bool {
    let scheme = url.scheme();
    if scheme != "http" && scheme != "https" {
        return true;
    }

    if let Some(host) = url.host_str() {
        let h = host.to_lowercase();
        if h == "x.com"
            || h.ends_with(".x.com")
            || h == "twitter.com"
            || h.ends_with(".twitter.com")
            || h.ends_with(".twimg.com")
        {
            return true;
        }
    }
    false
}

fn is_newer_version(latest: &str, current: &str) -> bool {
    let parse = |v: &str| -> Vec<u32> {
        v.trim_start_matches(['v', 'V'])
            .split('.')
            .filter_map(|s| s.parse::<u32>().ok())
            .collect()
    };
    let l = parse(latest);
    let c = parse(current);
    l > c
}

async fn check_github_update(app: tauri::AppHandle) {
    let current_version = app.package_info().version.to_string();
    let api_host = ["api", "github", "com"].join(".");
    let api_url = format!(
        "https://{}/repos/{}/{}/releases?per_page=5",
        api_host, GITHUB_USER, GITHUB_REPO_NAME
    );

    let client = match reqwest::Client::builder()
        .user_agent("TwitterClient-Updater")
        .build()
    {
        Ok(c) => c,
        Err(_) => return,
    };

    let res = match client.get(&api_url).send().await {
        Ok(r) if r.status().is_success() => r,
        _ => return,
    };

    let releases: Vec<serde_json::Value> = match res.json().await {
        Ok(list) => list,
        Err(_) => return,
    };

    let latest_release = match releases
        .into_iter()
        .find(|r| r["draft"].as_bool() != Some(true))
    {
        Some(r) => r,
        None => return,
    };

    let latest_tag = latest_release["tag_name"].as_str().unwrap_or("");
    let release_url = latest_release["html_url"]
        .as_str()
        .unwrap_or("https://github.com")
        .to_string();

    if !latest_tag.is_empty() && is_newer_version(latest_tag, &current_version) {
        let app_clone = app.clone();
        app.dialog()
            .message(format!(
                "新しいバージョン（{}）が公開されています。\n現在のバージョン: v{}\n\nリリースページをブラウザで開きますか？",
                latest_tag, current_version
            ))
            .title("アップデートのお知らせ")
            .buttons(MessageDialogButtons::OkCancelCustom(
                "リリースページを開く".to_string(),
                "あとで".to_string(),
            ))
            .show(move |ans| {
                if ans {
                    let _ = app_clone.opener().open_url(&release_url, None::<&str>);
                }
            });
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            set_webview_zoom,
            list_custom_themes,
            load_custom_theme,
            open_themes_folder
        ])
        .setup(|app| {
            let _ = get_themes_dir(app.handle());

            let logo_bytes = include_bytes!("twitterwebicon.png");
            let logo_b64 = general_purpose::STANDARD.encode(logo_bytes);
            let logo_inject = format!(
                "window['\x5f\x5fCUSTOM_TWITTER_LOGO\x5f\x5f'] = 'data:image/png;base64,{}';",
                logo_b64
            );

                        // 起動時に themes フォルダ内の全 .css と画像を読み込んでJS側へ直接渡す
            let mut themes_map = serde_json::Map::new();
            if let Ok(files) = list_custom_themes(app.handle().clone()) {
                for f in files {
                    if let Ok(css) = load_custom_theme(app.handle().clone(), f.clone()) {
                        themes_map.insert(f, serde_json::Value::String(css));
                    }
                }
            }
            let themes_json = serde_json::Value::Object(themes_map).to_string();
            let themes_inject = format!(
                "window['\x5f\x5fCUSTOM_THEMES_MAP\x5f\x5f'] = {};",
                themes_json
            );

            let custom_js = include_str!("custom.js");
            let full_script = format!("{}\n{}\n{}", logo_inject, themes_inject, custom_js);


            let app_handle_nav = app.handle().clone();
            let app_handle_new_win = app.handle().clone();

            let mut win_builder = WebviewWindowBuilder::new(
                app,
                "main",
                WebviewUrl::External("https://x.com".parse().unwrap()),
            )
            .title("Twitter")
            .inner_size(1200.0, 800.0)
            .zoom_hotkeys_enabled(true)
            .additional_browser_args("--disk-cache-size=67108864 --media-cache-size=67108864 --js-flags=--max-old-space-size=512")
            .initialization_script(&full_script)
            .on_navigation(move |url| {
                let url_str = url.as_str();
                if let Some(host) = url.host_str() {
                    if host == "tauri.local" || host == "open-themes.local" {
                        let _ = open_themes_folder(app_handle_nav.clone());
                        return false;
                    }
                                        if host == "set-zoom.local" {
                        if let Some((_, val_str)) = url.query_pairs().find(|(k, _)| k == "scale") {
                            if let Ok(scale) = val_str.parse::<f64>() {
                                let clamped = scale.clamp(0.5, 2.5);
                                if let Some(win) = app_handle_nav.get_webview_window("main") {
                                    let _ = win.set_zoom(clamped);
                                }
                            }
                        }
                        return false;
                    }

                    if host == "themes-sync.local" || host == "sync-themes.local" {
                        let mut map = serde_json::Map::new();
                        if let Ok(dir) = get_themes_dir(&app_handle_nav) {
                            if let Ok(entries) = std::fs::read_dir(&dir) {
                                for entry in entries.flatten() {
                                    let path = entry.path();
                                    if path.is_file() {
                                        if let Some(name) = path.file_name().and_then(|n| n.to_str()) {
                                            if name.to_lowercase().ends_with(".css") {
                                                if let Ok(css) = load_custom_theme(app_handle_nav.clone(), name.to_string()) {
                                                    map.insert(name.to_string(), serde_json::Value::String(css));
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        let json_str = serde_json::Value::Object(map).to_string();
                        let script = format!(
                            "window['\x5f\x5fCUSTOM_THEMES_MAP\x5f\x5f'] = {}; if(window['\x5f\x5fonCustomThemesSynced']) {{ window['\x5f\x5fonCustomThemesSynced'](); }}",
                            json_str
                        );
                        if let Some(win) = app_handle_nav.get_webview_window("main") {
                            let _ = win.eval(&script);
                        }
                        return false;
                    }
                }

                if is_internal_url(url) {
                    true
                } else {
                    let _ = app_handle_nav.opener().open_url(url_str, None::<&str>);
                    false
                }
            })
            .on_new_window(move |url, _features| {
                if !is_internal_url(&url) {
                    let _ = app_handle_new_win.opener().open_url(url.as_str(), None::<&str>);
                }
                tauri::webview::NewWindowResponse::Deny
            });

            if let Some(icon) = app.default_window_icon() {
                win_builder = win_builder.icon(icon.clone())?;
            }

            let window = win_builder.build()?;

            window.on_window_event(move |event| {
                if let WindowEvent::Focused(false) = event {
                    #[cfg(target_os = "windows")]
                    std::thread::spawn(|| {
                        std::thread::sleep(std::time::Duration::from_millis(400));
                        trim_all_webview_memory();
                    });
                }
            });

            let app_handle_update = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_secs(2));
                tauri::async_runtime::spawn(async move {
                    check_github_update(app_handle_update).await;
                });
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
