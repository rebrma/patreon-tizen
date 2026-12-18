# Patreon TV pro Samsung

**Čeština** · [English](README.md)

Neoficiální aplikace pro televizory Samsung s Tizenem 6.5 a novějším. Epizody můžeš ovládat ovladačem a po návratu pokračovat od uložené pozice.

[![Dát projektu hvězdičku](docs/github-star.svg)](https://github.com/rebrma/patreon-tizen#top)

Zpříjemnila ti aplikace sledování? Potěší mě hvězdička přes tlačítko **Star** nahoře v repozitáři.

<details>
<summary>Ukázka aplikace na TV</summary>

![Patreon TV](docs/screen.cs.png)

</details>

## Instalace na TV

[Stáhni nejnovější vydání](https://github.com/rebrma/patreon-tizen/releases/latest). Vyber variantu pro počítač, ze kterého budeš aplikaci instalovat. Všech pět instalátorů obsahuje stejný podepsaný televizní balíček.

| Počítač | Soubor | Návod |
| --- | --- | --- |
| Windows 10 nebo 11, x64 | `PatreonTV-1.0.1-Setup.exe` | Obrázkový průvodce nabízí češtinu i angličtinu |
| Linux, x64 nebo ARM64 | `PatreonTV-1.0.1-linux-*.tar.gz` | [Česky](docs/LINUX.cs.md) · [English](docs/LINUX.md) |
| macOS, Intel nebo Apple silicon | `PatreonTV-1.0.1-osx-*.tar.gz` | [Česky](docs/MACOS.cs.md) · [English](docs/MACOS.md) |

1. Připoj počítač i TV ke stejné síti. Na TV otevři **Apps → Nastavení aplikací**, zadej **12345** a zapni **Developer mode**. U některých televizí můžeš kód zadat přímo na obrazovce Apps.
2. Do **Host PC IP** napiš **IPv4 adresu počítače**, potvrď ji a restartuj TV.
3. Na TV otevři **Nastavení → Síť → Stav sítě → Nastavení IP**. Do instalátoru na počítači zadej **IPv4 adresu televizoru**. Aplikaci nainstaluj a spusť.
4. Přímo v aplikaci si vyber jazyk. Jazyk instalátoru se vybírá samostatně.

## Účet a přehrávání

Na domovské obrazovce zvol **Přihlášení k Patreonu → Přihlásit se v aplikaci**. Přímo v okně televizní aplikace se otevře oficiální stránka Patreonu. Na ní dokonči požadované přihlášení nebo ověření. Nabídka **Patreon** otevře také tvoje příspěvky, vyhledávání tvůrců a správu členství. Tlačítkem **Zpět** se vracej po navštívených stránkách. Pokud televize na webu zůstane, aplikaci ukonči a znovu otevři.

Pokud Patreon nebo poskytovatel přihlášení vyžaduje podporovaný prohlížeč, vrať se do nabídky **Přihlášení k Patreonu** a zvol **Přihlásit se v prohlížeči TV**. Prohlížeč může vyžadovat samostatné přihlášení. Knihovna podcastů používá RSS odkazy přidané podle návodu níže. [Podporované prohlížeče podle Googlu](https://support.google.com/accounts/answer/7675428?hl=cs)

![Možnosti přihlášení v televizní aplikaci](docs/login.cs.png)

### Přidání podcastu

1. Na telefonu nebo počítači se přihlas k Patreonu a otevři stránku tvůrce. V sekci **Členství** (případně **Další → Tvoje členství**) zvol **Poslouchat v jiných podcastových aplikacích**, vyber pořad a zkopíruj jeho RSS odkaz. Tato možnost se zobrazí, pokud tvůrce podcast pro tvé členství povolil.
2. Na televizi otevři **Podcasty → Přidat podcast**, zadej celý odkaz a zvol **Načíst podcast**. Při psaní se odkaz skryje.
3. Vyber epizodu a stiskni **Přehrát**. Tlačítkem **Zpět** se vrátíš na stejnou epizodu v seznamu. Příště vyber **Pokračovat od** a navážeš na uloženou pozici. **Odebrat podcast** smaže jeho odkaz i uložené pozice z této televize.

![Přidání osobního podcastu na televizi](docs/screen.cs.png)

- Podcasty přehraješ přímo v aplikaci a můžeš se vrátit na místně uloženou pozici. Z videopříspěvku se v RSS může objevit zvuková stopa, pokud ji tam tvůrce zařadil.
- Plná videa a nákupy obsluhuje web Patreonu. Dostupnost závisí na webovém prostředí televize, způsobu přihlášení a konkrétním příspěvku.

Osobní odkaz RSS zpřístupňuje epizody, které do něj tvůrce zahrnul. Zadávej ho pouze na důvěryhodné televizi. Ve snímcích obrazovky a hlášeních chyb soukromé odkazy vynech. Přihlášení k účtu a změny předplatného probíhají na [oficiálním webu Patreon](https://www.patreon.com/). [Nápověda platformy](https://support.patreon.com/hc/en-us/articles/360041347732-How-to-use-your-audio-RSS)

## Sestavení a kontrola

Ke stažení je také samostatný podepsaný WGT a seznam kontrolních součtů SHA-256. Ve Windows spočítáš otisk příkazem `Get-FileHash .\PatreonTV-1.0.1-Setup.exe -Algorithm SHA256`. Windows instalátor nemá podpis Authenticode. Příkazy pro Linux a macOS jsou v návodech výše.

Zdroj televizní aplikace je ve složce [app](app). Příkaz `.\setup-kit\Package-Widget.ps1 -OutputFile .\dist\app-unsigned.wgt` spuštěný z kořene repozitáře vytvoří nepodepsaný widget. Podepisovací nástroj a zdroj průvodce pro Windows najdeš v [instalačním kitu](setup-kit). Soukromé podpisové klíče patří mimo repozitář. Pro sestavení průvodce k tomuto vydání stáhni veřejný podepsaný widget a spusť:

```powershell
.\setup-kit\Build.ps1 -Profile .\setup-kit\profiles\patreon\profile.json -WidgetPath .\PatreonTV-1.0.1-public.wgt -OutputDirectory .\dist
```

[Sestavení pro Linux a macOS](portable/README.md) · [Licence instalátoru](setup-kit/src/THIRD-PARTY.txt) · [Autoři ilustrací](setup-kit/src/docs/GUIDE-SOURCES.cs.md)
