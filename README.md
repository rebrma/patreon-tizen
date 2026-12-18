# Patreon TV for Samsung

**English** · [Česky](README.cs.md)

An unofficial app for Samsung TVs with Tizen 6.5 or later. Play episodes with the remote and keep your place between sessions.

[![Star this project](docs/github-star.svg)](https://github.com/rebrma/patreon-tizen#top)

Enjoy using it? Give the project a **Star** at the top of the repository.

<details>
<summary>TV app preview</summary>

![Patreon TV](docs/screen.en.png)

</details>

## Install on your TV

[Download the latest release](https://github.com/rebrma/patreon-tizen/releases/latest). Choose the installer for the computer that will connect to your TV. All five installers contain the same signed widget.

| Computer | Download | Guide |
| --- | --- | --- |
| Windows 10 or 11, x64 | `PatreonTV-1.0.1-Setup.exe` | Choose English or Czech in the illustrated wizard |
| Linux, x64 or ARM64 | `PatreonTV-1.0.1-linux-*.tar.gz` | [English](docs/LINUX.md) · [Česky](docs/LINUX.cs.md) |
| macOS, Intel or Apple silicon | `PatreonTV-1.0.1-osx-*.tar.gz` | [English](docs/MACOS.md) · [Česky](docs/MACOS.cs.md) |

1. Connect the computer and TV to the same network. On the TV, open **Apps → App Settings**, enter **12345** and enable **Developer mode**. Some models accept the code directly on the Apps screen.
2. Enter **the computer’s IPv4 address** in **Host PC IP**, confirm and restart the TV.
3. On the TV, find **Settings → Network → Network Status → IP Settings**. Enter **the TV’s IPv4 address** in the installer on the computer. Choose **Install**, then launch the app.
4. Choose your language in the TV app. The TV language can be selected independently of the installer.

## Account and playback

On the home screen, choose **Patreon sign-in → Sign in within the app**. The official Patreon page opens in the TV app window. Complete any sign-in or verification requested by Patreon there. The **Patreon** menu also opens the official feed, discovery and membership pages. Press **Back** to retrace your steps. If the television keeps the website on screen, close the app and reopen it to return to podcasts.

If Patreon or a sign-in provider asks for a supported browser, return to **Patreon sign-in** and choose **Sign in using the TV browser**. The TV browser may ask you to sign in separately. The app’s podcast library uses the RSS links you add below. [Google’s supported-browser guidance](https://support.google.com/accounts/answer/7675428)

![Sign-in options in the TV app](docs/login.en.png)

### Add a podcast

1. On your phone or computer, sign in to Patreon and open the creator’s page. Under **Membership** (or **More → Your membership**), choose **Listen in other podcast apps**, select your show, then copy its RSS link. This option appears when the creator has enabled a podcast for your membership.
2. On the TV, open **Podcasts → Add podcast**, enter the complete link and select **Load podcast**. The address stays masked while you type.
3. Choose an episode and press **Play**. Press **Back** to return to the same episode in the list. Next time, choose **Resume from** to continue where you left off. **Remove podcast** deletes its link and listening positions from this TV.

![Add a personal podcast on the TV](docs/screen.en.png)

- Play podcast episodes from the TV app and resume locally. A video post can appear in the feed as audio when its creator includes it.
- Full videos and checkout run on Patreon’s website. Availability depends on the TV’s web engine, the sign-in provider and the individual post.

A personal RSS link grants access to the episodes included by its creator. Enter it only on a trusted television. Screenshots, bug reports and issues should omit private links. Account sign-in and subscription changes take place on the [official Patreon website](https://www.patreon.com/). [Platform help](https://support.patreon.com/hc/en-us/articles/360041347732-How-to-use-your-audio-RSS)

## Build and verification

The release includes a signed WGT and SHA-256 checksums. On Windows, use `Get-FileHash .\PatreonTV-1.0.1-Setup.exe -Algorithm SHA256` to check the EXE. The Windows installer has no Authenticode signature. Linux and macOS verification commands are in the platform guides.

The television source lives in [app](app). Run `.\setup-kit\Package-Widget.ps1 -OutputFile .\dist\app-unsigned.wgt` from the repository root to assemble an unsigned WGT. The [setup kit](setup-kit) contains the signing helper and Windows installer source. Keep signing keys outside the repository. To rebuild the installer for this public release, download its signed widget, then run:

```powershell
.\setup-kit\Build.ps1 -Profile .\setup-kit\profiles\patreon\profile.json -WidgetPath .\PatreonTV-1.0.1-public.wgt -OutputDirectory .\dist
```

[Linux and macOS build instructions](portable/README.md) · [Installer notices](setup-kit/src/THIRD-PARTY.txt) · [Setup illustration credits](setup-kit/src/docs/GUIDE-SOURCES.md)
