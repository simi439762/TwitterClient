use base64::{engine::general_purpose, Engine as _};
use tauri::{WebviewUrl, WebviewWindowBuilder, WindowEvent};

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
        // 1. 親プロセス自体のメモリを解放
        let _ = EmptyWorkingSet(GetCurrentProcess());

        // 2. 起動中のすべての msedgewebview2.exe のメモリを解放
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let logo_bytes = include_bytes!("twitterwebicon.png");
            let logo_b64 = general_purpose::STANDARD.encode(logo_bytes);
            let logo_inject = format!(
                "window.__CUSTOM_TWITTER_LOGO__ = 'data:image/png;base64,{}';",
                logo_b64
            );

            let custom_js = include_str!("custom.js");
            let full_script = format!("{}\n{}", logo_inject, custom_js);

            let mut win_builder = WebviewWindowBuilder::new(
                app,
                "main",
                WebviewUrl::External("https://x.com".parse().unwrap()),
            )
            .title("Twitter")
            .inner_size(1200.0, 800.0)
            .zoom_hotkeys_enabled(true)
            .additional_browser_args("--disk-cache-size=33554432 --media-cache-size=33554432 --js-flags=--max-old-space-size=192 --renderer-process-limit=2")
            .initialization_script(&full_script);

            if let Some(icon) = app.default_window_icon() {
                win_builder = win_builder.icon(icon.clone())?;
            }

            let window = win_builder.build()?;

            // ウィンドウからフォーカスが外れたら、少し待ってから全WebView2プロセスのメモリを解放
            window.on_window_event(move |event| {
                if let WindowEvent::Focused(false) = event {
                    #[cfg(target_os = "windows")]
                    std::thread::spawn(|| {
                        // JS側のクリーンアップ完了を少し待ってからOSへメモリ返却
                        std::thread::sleep(std::time::Duration::from_millis(400));
                        trim_all_webview_memory();
                    });
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
