use base64::{engine::general_purpose, Engine as _};
use tauri::{WebviewUrl, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons};
use tauri_plugin_opener::OpenerExt;

// ★ ここをご自身の「GitHubユーザー名/リポジトリ名」に書き換えてください
const GITHUB_REPO: &str = "simi439762/TwitterClient";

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

/// アプリ内で開くことを許可するドメインか判定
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

/// "v0.3.0" と "0.2.1" のようなバージョン文字列を比較し、latest が新しければ true を返す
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

/// GitHub Releases の最新バージョンを確認してダイアログ通知する
async fn check_github_update(app: tauri::AppHandle) {
    let current_version = app.package_info().version.to_string();
    let api_url = format!("https://github.com{}/releases/latest", GITHUB_REPO);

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

    let json: serde_json::Value = match res.json().await {
        Ok(j) => j,
        Err(_) => return,
    };

    let latest_tag = json["tag_name"].as_str().unwrap_or("");
    let release_url = json["html_url"]
        .as_str()
        .unwrap_or("https://github.com")
        .to_string();

    if !latest_tag.is_empty() && is_newer_version(latest_tag, &current_version) {
        let ans = app
            .dialog()
            .message(format!(
                "新しいバージョン（{}）が公開されています。\n現在のバージョン: v{}\n\nリリースページをブラウザで開きますか？",
                latest_tag, current_version
            ))
            .title("アップデートのお知らせ")
            .buttons(MessageDialogButtons::OkCancelCustom(
                "リリースページを開く".to_string(),
                "あとで".to_string(),
            ))
            .blocking_show();

        if ans {
            let _ = app.opener().open_url(&release_url, None::<&str>);
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let logo_bytes = include_bytes!("twitterwebicon.png");
            let logo_b64 = general_purpose::STANDARD.encode(logo_bytes);
            let logo_inject = format!(
                "window.__CUSTOM_TWITTER_LOGO__ = 'data:image/png;base64,{}';",
                logo_b64
            );

            let custom_js = include_str!("custom.js");
            let full_script = format!("{}\n{}", logo_inject, custom_js);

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
            .additional_browser_args("--disk-cache-size=33554432 --media-cache-size=33554432 --js-flags=--max-old-space-size=192 --renderer-process-limit=2")
            .initialization_script(&full_script)
            .on_navigation(move |url| {
                if is_internal_url(url) {
                    true
                } else {
                    let _ = app_handle_nav.opener().open_url(url.as_str(), None::<&str>);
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

            // 起動時にバックグラウンドで最新リリースを確認
            let app_handle_update = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                check_github_update(app_handle_update).await;
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
