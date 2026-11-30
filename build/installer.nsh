!include nsDialogs.nsh

!ifndef BUILD_UNINSTALLER
Var N1ceDesktopCheckbox
Var N1ceStartMenuCheckbox
Var N1ceDesktopShortcut
Var N1ceStartMenuShortcut

!macro customPageAfterChangeDir
  Page custom N1ceOptionsShow N1ceOptionsLeave
Function N1ceOptionsShow
  ${If} ${isUpdated}
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "N1ceOS" "Choose where to create shortcuts."
  nsDialogs::Create 1018
  Pop $0
  StrCmp $0 error 0 +2
  Abort
  ${NSD_CreateLabel} 0 0 100% 24u "N1ceOS is a desktop operating system simulation."
  Pop $0
  ${NSD_CreateCheckbox} 0 30u 100% 12u "Create a Start menu shortcut"
  Pop $N1ceStartMenuCheckbox
  ${NSD_SetState} $N1ceStartMenuCheckbox $N1ceStartMenuShortcut
  ${NSD_CreateCheckbox} 0 48u 100% 12u "Create a Desktop shortcut"
  Pop $N1ceDesktopCheckbox
  ${NSD_SetState} $N1ceDesktopCheckbox $N1ceDesktopShortcut
  nsDialogs::Show
FunctionEnd

Function N1ceOptionsLeave
  ${NSD_GetState} $N1ceStartMenuCheckbox $N1ceStartMenuShortcut
  ${NSD_GetState} $N1ceDesktopCheckbox $N1ceDesktopShortcut
FunctionEnd

!macroend

!macro customInit
  StrCpy $N1ceDesktopShortcut ${BST_UNCHECKED}
  StrCpy $N1ceStartMenuShortcut ${BST_UNCHECKED}
!macroend

!macro customInstall
  ${If} $N1ceDesktopShortcut == ${BST_CHECKED}
    CreateShortcut "$DESKTOP\N1ceOS.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  ${EndIf}
  ${If} $N1ceStartMenuShortcut == ${BST_CHECKED}
    CreateShortcut "$SMPROGRAMS\N1ceOS.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  ${EndIf}
!macroend
!endif

!macro customUnInstall
  ${IfNot} ${isUpdated}
    Delete "$DESKTOP\N1ceOS.lnk"
    Delete "$SMPROGRAMS\N1ceOS.lnk"
  ${EndIf}
!macroend
