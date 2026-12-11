!macro NSIS_HOOK_POSTINSTALL
  ; 「現在のユーザーのみ」でインストールした場合のショートカット名をリネーム
  IfFileExists "$DESKTOP\TwitterClient.lnk" 0 +2
    Rename "$DESKTOP\TwitterClient.lnk" "$DESKTOP\Twitter.lnk"

  IfFileExists "$SMPROGRAMS\TwitterClient\TwitterClient.lnk" 0 +2
    Rename "$SMPROGRAMS\TwitterClient\TwitterClient.lnk" "$SMPROGRAMS\TwitterClient\Twitter.lnk"

  ; 「すべてのユーザー」でインストールした場合のショートカット名をリネーム
  SetShellVarContext all
  IfFileExists "$DESKTOP\TwitterClient.lnk" 0 +2
    Rename "$DESKTOP\TwitterClient.lnk" "$DESKTOP\Twitter.lnk"

  IfFileExists "$SMPROGRAMS\TwitterClient\TwitterClient.lnk" 0 +2
    Rename "$SMPROGRAMS\TwitterClient\TwitterClient.lnk" "$SMPROGRAMS\TwitterClient\Twitter.lnk"
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ; アンインストール時にリネーム後のショートカットも確実に削除
  Delete "$DESKTOP\Twitter.lnk"
  Delete "$SMPROGRAMS\TwitterClient\Twitter.lnk"

  SetShellVarContext all
  Delete "$DESKTOP\Twitter.lnk"
  Delete "$SMPROGRAMS\TwitterClient\Twitter.lnk"
!macroend
