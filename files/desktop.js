document.addEventListener('DOMContentLoaded', () => {
    // ... (Your JavaScript from above - keep all of it, with the following additions) ...
    document.getElementById("fullscreen-option").addEventListener("click", () => {
        if (document.fullscreenEnabled) {
            document.documentElement.requestFullscreen();
        }
    })
    document.addEventListener('fullscreenchange', (event) => {
        if (document.fullscreenElement) {
            document.getElementById("fullscreen-option").style.display = "none";
        } else {
            document.getElementById("fullscreen-option").style.display = "block";
        }
    });
    const desktopIcons = document.querySelectorAll('.desktop-icon');
    const windows = document.querySelectorAll('.window');
    const folderIcons = document.querySelectorAll('.folder-icon');
    const folderViews = document.querySelectorAll('.folder-view');
    const windowContainer = document.querySelector('.window-container');
    const closeButtons = document.querySelectorAll('.window-close');
    const resizeHandles = document.querySelectorAll('.window-resize-handle');
    const startButton = document.querySelector('.start-button');
    const taskbarIcons = document.querySelectorAll('.taskbar-icon');
    const searchInput = document.getElementById('search-input');
    const taskbarTime = document.getElementById('taskbar-time'); // Select time element within taskbar-time
    const timeDisplayTime = document.querySelector('.taskbar-time-time'); // Select time element within taskbar-time
    const timeDisplayDate = document.querySelector('.taskbar-time-date'); // Select date element within taskbar-time
    const notificationIcon = document.getElementById('notification-icon');
    const notificationPopup = document.getElementById('notification-popup');
    const notificationList = document.getElementById('notification-list');

    const zoomInButton = document.getElementById('zoom-in');
    const zoomOutButton = document.getElementById('zoom-out');
    const zoomResetButton = document.getElementById('zoom-reset');
    const calendarPopup = document.getElementById('calendar-popup');
    const calendarHeader = document.getElementById('calendar-header');
    const calendarDays = document.getElementById('calendar-days');
    const wifiIcon = document.getElementById('wifi-icon');
    const locationIcon = document.getElementById('location-icon');
    const batteryIcon = document.getElementById('battery-icon');
    const wifiTooltipText = document.getElementById('wifi-tooltip');
    const locationTooltipText = document.getElementById('location-tooltip');
    const batteryTooltipText = document.getElementById('battery-tooltip');


    // --- Start Menu Elements ---
    const startMenu = document.getElementById('start-menu');
    const restartOption = document.getElementById('restart-option');
    const shutdownOption = document.getElementById('shutdown-option');

    let pdfPage = null;
    let pdfViewport = null;
    let pdfCanvas = null;
    let pdfCanvasContext = null;
    let currentScale = 1.0;
    let calendarVisible = false;
    let notificationVisible = false;

    let currentZIndex = 1;

    // --- Windows Terminal Functionality ---
    const terminalWindow = document.getElementById('terminal-window');
    const terminalInput = document.getElementById('terminal-input');
    const terminalOutput = document.getElementById('terminal-output');
    const terminalPrompt = document.getElementById('terminal-prompt');
    const terminalTabTitle = document.getElementById('terminal-tab-title');
    const terminalMinimize = document.getElementById('terminal-minimize');
    const terminalMaximize = document.getElementById('terminal-maximize');

    let commandHistory = [];
    let historyIndex = -1;
    let terminalInitialized = false;
    let matrixInterval = null;

    function buildFileSystem() {
        return {
            name: 'C:',
            type: 'dir',
            contents: {
                'Users': {
                    type: 'dir',
                    contents: {
                        'Aarush': {
                            type: 'dir',
                            contents: {
                                'Projects': {
                                    type: 'dir',
                                    contents: {
                                        'LinkedLamp': {
                                            type: 'file',
                                            content: 'Project: Linked Lamp - Open-Source IoT Device\nDates: Feb 2026 – Apr 2026\nDescription: Custom Wi-Fi friendship lamp with ESP32 non-blocking C++ firmware, MQTT real-time synchronization, and companion PWA.\nURL: https://linkedlamp.com\n(Type "start lamp" to launch)'
                                        },
                                        'BambuControl': {
                                            type: 'file',
                                            content: 'Project: BambuControl - 3D Printer Security System\nDates: Dec 2025 – Feb 2026\nAssociated: Georgia Tech John H. Martinson Honors Program\nDescription: Hybrid IoT access-control system for shared Bambu Lab 3D printers using Python, MQTT, Google Apps Script, and Levenshtein fuzzy matching.\nURL: https://github.com/aarushmagic/BambuControl\n(Type "start bambu" to launch)'
                                        },
                                        'RSA_Encryption': {
                                            type: 'file',
                                            content: 'Project: RSA Encryption Demo\nDescription: Interactive visualization and preview of RSA cryptographic keypair generation and encryption.\nURL: https://rsa.aarushmagic.com/preview\n(Type "start rsa" to launch)'
                                        },
                                        'Sundial_Maker': {
                                            type: 'file',
                                            content: 'Project: Sundial Maker\nDescription: Interactive 3D printable sundial generator with customized angles based on geolocation.\nURL: https://sundial.aarushmagic.com/make/two\n(Type "start sundial" to launch)'
                                        },
                                        'Font_Maker': {
                                            type: 'file',
                                            content: 'Project: Font Maker\nDescription: Tool to turn handwriting samples into custom usable TTF/OTF vector fonts.\nURL: https://fonts.aarushmagic.com\n(Type "start font" to launch)'
                                        },
                                        'Photo_Carousel': {
                                            type: 'file',
                                            content: 'Project: Aarush\'s Photos\nDescription: High-resolution photography gallery and photo carousel.\nURL: https://photos.aarushmagic.com\n(Type "start photos" to launch)'
                                        },
                                        'Aarush_Magic': {
                                            type: 'file',
                                            content: 'Project: Aarush Magic\nDescription: Portfolio of magic performances, illusions, and sleight-of-hand craft.\nURL: https://aarushmagic.com\n(Type "start magic" to launch)'
                                        }
                                    }
                                },
                                'Awards': {
                                    type: 'dir',
                                    elementId: 'awards-icon',
                                    contents: {
                                        'Innovation_in_Honors_Award_2026.txt': {
                                            type: 'file',
                                            elementId: 'honors26',
                                            content: 'Award: Innovation in Honors Award - 2026\nOrganization: Georgia Tech John H. Martinson Honors Program\nHonored for: Engineering BambuControl access-control IoT architecture for the honors makerspace.'
                                        },
                                        'Tom_Morley_Multivariable_Calculus_2023.txt': {
                                            type: 'file',
                                            elementId: 'multimorley',
                                            content: 'Award: Tom Morley Award in Multivariable Calculus - 2023\nOrganization: Georgia Tech School of Mathematics\nHonored for: Exceptional mathematical achievement in Multivariable Calculus.'
                                        },
                                        'Tom_Morley_Linear_Algebra_2022.txt': {
                                            type: 'file',
                                            elementId: 'linearmorley',
                                            content: 'Award: Tom Morley Award in Linear Algebra - 2022\nOrganization: Georgia Tech School of Mathematics\nHonored for: Exceptional mathematical achievement in Linear Algebra.'
                                        }
                                    }
                                },
                                'Resume.pdf': {
                                    type: 'file',
                                    elementId: 'resume-icon',
                                    content: 'Aarush Lanjharia - Resume\nEducation: B.S. in Computer Science @ Georgia Tech\nThreads: Intelligence & Cybersecurity\n(Type "start resume" to view PDF)'
                                },
                                'About_Me.txt': {
                                    type: 'file',
                                    content: 'Name: Aarush Lanjharia\nRole: CS Student @ Georgia Institute of Technology\nSpecializations: Intelligence & Cybersecurity\nPassions: IoT & Embedded Systems, 3D Printing, Software Security, Magic Performance, Paper Crafts'
                                },
                                'Skills.txt': {
                                    type: 'file',
                                    content: 'Languages: C/C++, Python, JavaScript/TypeScript, HTML/CSS, SQL\nFrameworks & Tech: ESP32/Arduino, MQTT, WebSockets, Node.js, REST APIs, Google Apps Script\nSecurity & Systems: Linux, Cryptography, Access-Control Systems, Reverse Engineering\nHardware: 3D Printing (FDM/Bambu), Microcontrollers, Sensor Integration'
                                },
                                'Contact.txt': {
                                    type: 'file',
                                    content: 'Email: alanjharia@gmail.com\nLinkedIn: https://www.linkedin.com/in/aarushl/\nGitHub: https://github.com/aarushmagic\nWebsite: https://aarushmagic.com'
                                }
                            }
                        }
                    }
                }
            }
        };
    }

    let fileSystem = buildFileSystem();
    let currentPathArray = ['Users', 'Aarush'];

    function getCurrentPathString() {
        return currentPathArray.length === 0 ? 'C:\\' : 'C:\\' + currentPathArray.join('\\');
    }

    function updatePrompt() {
        if (terminalPrompt) {
            terminalPrompt.textContent = getCurrentPathString() + '>';
        }
    }

    function getNodeByPath(pathParts) {
        let node = fileSystem;
        for (const part of pathParts) {
            if (node && node.contents && node.contents[part]) {
                node = node.contents[part];
            } else {
                return null;
            }
        }
        return node;
    }

    function getCurrentDirectory() {
        return getNodeByPath(currentPathArray) || fileSystem;
    }

    function printToTerminal(text, className = 'terminal-line') {
        const outputLine = document.createElement('div');
        outputLine.className = className;
        outputLine.textContent = text;
        terminalOutput.appendChild(outputLine);
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
        const terminalContent = document.getElementById('terminal-content');
        if (terminalContent) {
            terminalContent.scrollTop = terminalContent.scrollHeight;
        }
    }

    function initTerminalBanner() {
        if (!terminalInitialized) {
            terminalInitialized = true;
            printToTerminal('Portfolio OS [Version 2026.1.0]\n(c) Aarush Lanjharia. All rights reserved.\n\nWelcome to Aarush\'s Terminal! Type \'help\' for commands or \'projects\' to view projects.\n', 'terminal-banner');
            updatePrompt();
        }
    }

    initTerminalBanner();

    function executeCommand(rawCommand) {
        const command = rawCommand.trim();
        if (!command) return;

        commandHistory.push(command);
        historyIndex = -1;

        const parts = command.split(/\s+/);
        const baseCommand = parts[0].toLowerCase();
        const args = parts.slice(1);

        switch (baseCommand) {
            case 'help':
            case '?':
            case 'man':
                if (args[0]) {
                    const topic = args[0].toLowerCase();
                    if (['dir', 'ls'].includes(topic)) {
                        printToTerminal('dir / ls: List files and subdirectories in the current folder.');
                    } else if (['cd'].includes(topic)) {
                        printToTerminal('cd <path>: Change current working directory. Examples: "cd Projects", "cd ..", "cd \\"');
                    } else if (['type', 'cat'].includes(topic)) {
                        printToTerminal('type <file>: Display the contents of a file.');
                    } else if (['start', 'open'].includes(topic)) {
                        printToTerminal('start <target>: Launch an app or website. Options: lamp, bambu, rsa, sundial, font, photos, magic, resume, edge, github, linkedin, mail, awards, or any URL.');
                    } else if (['color', 'theme'].includes(topic)) {
                        printToTerminal('color <theme>: Change terminal visual style. Themes: cmd, powershell, matrix, retro, cyberpunk, light, default.');
                    } else {
                        printToTerminal(`Help available for: dir, cd, type, start, color, projects, whoami, skills, calc, ping, ipconfig.`);
                    }
                    break;
                }
                printToTerminal(`
======================= TERMINAL COMMANDS =======================

 NAVIGATION & FILES:
   dir / ls          List directory contents with Windows details
   cd <dir>          Change directory (e.g. cd Projects, cd .., cd \\)
   pwd               Print current working directory path
   tree              Display visual tree of files and directories
   type / cat <file> Display contents of a text or project file

 PORTFOLIO & LAUNCHERS:
   projects          List all interactive projects and descriptions
   skills            View technical skills & domain expertise
   awards            Display honors and awards
   whoami            Learn more about Aarush Lanjharia
   contact           Show contact methods (Email, LinkedIn, GitHub)
   resume            Open resume preview
   start <app/url>   Launch any project, app, or website:
                     [lamp, bambu, rsa, sundial, font, photos, magic,
                      resume, edge, github, linkedin, mail, <url>]

 SYSTEM & UTILITIES:
   cls / clear       Clear the terminal screen
   systeminfo        Display Windows OS & system overview (neofetch)
   ipconfig          Display IP address and network configuration
   ping <host>       Simulate network ping to a remote host
   curl <url>        Simulate HTTP fetch from a web address
   calc <expr>       Evaluate math expression (e.g. calc 2^10 + 24)
   color <theme>     Change theme (cmd, powershell, matrix, retro, cyberpunk, light)
   matrix            Toggle matrix digital rain animation
   history           List previously entered command history
   echo <text>       Display text (e.g. echo %USERNAME%)
   date / time       Display current system date and time
   fullscreen        Toggle fullscreen mode
   restart           Reload the operating system
   shutdown          Close all opened tabs and shutdown
   exit / quit       Close the terminal window

Type 'help <command>' for specific info, or run any command above!`);
                break;

            case 'clear':
            case 'cls':
                terminalOutput.innerHTML = '';
                if (matrixInterval) {
                    clearInterval(matrixInterval);
                    matrixInterval = null;
                }
                break;

            case 'dir':
            case 'ls':
            case 'get-childitem':
            case 'gci':
                const currDir = getCurrentDirectory();
                if (!currDir || currDir.type !== 'dir') {
                    printToTerminal('Error reading directory.');
                    return;
                }
                const dateStr = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
                const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                let totalFiles = 0;
                let totalBytes = 0;
                let totalDirs = 2; // . and ..
                let dirLines = [];
                dirLines.push(` Volume in drive C has no label.`);
                dirLines.push(` Volume Serial Number is 4B8A-7C12`);
                dirLines.push(``);
                dirLines.push(` Directory of ${getCurrentPathString()}`);
                dirLines.push(``);
                dirLines.push(`${dateStr}  ${timeStr}    <DIR>          .`);
                dirLines.push(`${dateStr}  ${timeStr}    <DIR>          ..`);

                for (const name in currDir.contents) {
                    const item = currDir.contents[name];
                    if (item.type === 'dir') {
                        totalDirs++;
                        dirLines.push(`${dateStr}  ${timeStr}    <DIR>          ${name}`);
                    } else {
                        totalFiles++;
                        const size = item.content ? item.content.length * 14 : 1024;
                        totalBytes += size;
                        const formattedSize = size.toLocaleString().padStart(14, ' ');
                        dirLines.push(`${dateStr}  ${timeStr}    ${formattedSize} ${name}`);
                    }
                }
                dirLines.push(`               ${totalFiles} File(s)    ${totalBytes.toLocaleString()} bytes`);
                dirLines.push(`               ${totalDirs} Dir(s)   512,842,915,840 bytes free`);
                printToTerminal(dirLines.join('\n'));
                break;

            case 'cd':
            case 'chdir':
            case 'set-location':
                if (!args[0] || args[0] === '~') {
                    currentPathArray = ['Users', 'Aarush'];
                    updatePrompt();
                    break;
                }
                const targetPath = args[0].replace(/\\/g, '/');
                if (targetPath === '/' || targetPath === '\\' || targetPath.toUpperCase() === 'C:' || targetPath.toUpperCase() === 'C:/') {
                    currentPathArray = [];
                    updatePrompt();
                    break;
                }
                const segments = targetPath.split('/').filter(s => s.length > 0);
                let tempArray = [...currentPathArray];
                let error = false;
                for (const seg of segments) {
                    if (seg === '.') {
                        continue;
                    } else if (seg === '..') {
                        if (tempArray.length > 0) {
                            tempArray.pop();
                        }
                    } else {
                        const curr = getNodeByPath(tempArray);
                        let foundKey = null;
                        if (curr && curr.contents) {
                            for (const k in curr.contents) {
                                if (k.toLowerCase() === seg.toLowerCase() && curr.contents[k].type === 'dir') {
                                    foundKey = k;
                                    break;
                                }
                            }
                        }
                        if (foundKey) {
                            tempArray.push(foundKey);
                        } else {
                            printToTerminal(`The system cannot find the path specified: ${args[0]}`);
                            error = true;
                            break;
                        }
                    }
                }
                if (!error) {
                    currentPathArray = tempArray;
                    updatePrompt();
                }
                break;

            case 'pwd':
            case 'get-location':
            case 'gl':
                printToTerminal(getCurrentPathString());
                break;

            case 'type':
            case 'cat':
            case 'view':
                if (!args[0]) {
                    printToTerminal('The syntax of the command is incorrect. Usage: type <filename>');
                    return;
                }
                const fileName = args.join(' ');
                const currDirNode = getCurrentDirectory();
                let foundFile = null;
                if (currDirNode && currDirNode.contents) {
                    if (currDirNode.contents[fileName]) {
                        foundFile = currDirNode.contents[fileName];
                    } else {
                        for (const k in currDirNode.contents) {
                            if (k.toLowerCase() === fileName.toLowerCase()) {
                                foundFile = currDirNode.contents[k];
                                break;
                            }
                        }
                    }
                }
                if (foundFile) {
                    if (foundFile.type === 'dir') {
                        printToTerminal(`Access is denied. '${fileName}' is a directory.`);
                    } else {
                        printToTerminal(foundFile.content || foundFile.description || `File: ${fileName}`);
                    }
                } else {
                    printToTerminal(`The system cannot find the file specified: ${fileName}`);
                }
                break;

            case 'tree':
                function renderTree(node, prefix = '') {
                    let lines = [];
                    if (!node || !node.contents) return lines;
                    const keys = Object.keys(node.contents);
                    keys.forEach((key, idx) => {
                        const isLast = idx === keys.length - 1;
                        const item = node.contents[key];
                        const branch = isLast ? '└───' : '├───';
                        lines.push(`${prefix}${branch}${key}`);
                        if (item.type === 'dir') {
                            const subPrefix = prefix + (isLast ? '    ' : '│   ');
                            lines.push(...renderTree(item, subPrefix));
                        }
                    });
                    return lines;
                }
                let treeLines = [`Folder PATH listing for volume OS`, `${getCurrentPathString()}`];
                treeLines.push(...renderTree(getCurrentDirectory()));
                printToTerminal(treeLines.join('\n'));
                break;

            case 'projects':
                printToTerminal(`
AARUSH LANJHARIA - FEATURED PROJECTS
----------------------------------------------------------------------------------
[1] Linked Lamp: Open-Source IoT Device (Feb 2026 – Apr 2026)
    • Wi-Fi friendship lamp with ESP32 non-blocking C++ firmware & MQTT pipeline.
    • Companion PWA for Wi-Fi provisioning & color sync without app install.
    • Launch: type "start lamp"  |  Web: https://linkedlamp.com

[2] BambuControl - 3D Printer Security System (Dec 2025 – Feb 2026)
    • Georgia Tech Martinson Honors Program makerspace access control.
    • Python MQTT daemon on local server + Google Apps Script with Levenshtein fuzzy matching.
    • Launch: type "start bambu" |  GitHub: https://github.com/aarushmagic/BambuControl

[3] RSA Encryption Simulator
    • Interactive visualization of RSA prime selection, key generation & ciphering.
    • Launch: type "start rsa"   |  Web: https://rsa.aarushmagic.com/preview

[4] Sundial Maker
    • Custom 3D printable sundial generator with latitude/longitude calibration.
    • Launch: type "start sundial" | Web: https://sundial.aarushmagic.com/make/two

[5] Font Maker
    • Generates true vector fonts from custom handwritten character glyphs.
    • Launch: type "start font"  |  Web: https://fonts.aarushmagic.com

[6] Photo Carousel
    • Curated photo collection and portfolio showcase.
    • Launch: type "start photos"|  Web: https://photos.aarushmagic.com

[7] Aarush Magic
    • Magic performances, sleight-of-hand tricks, and paper craftsmanship.
    • Launch: type "start magic" |  Web: https://aarushmagic.com
----------------------------------------------------------------------------------
Hint: Type "start <name>" to launch any project!`);
                break;

            case 'start':
            case 'open':
                if (!args[0]) {
                    printToTerminal('Usage: start <app | project | url>\nAvailable: lamp, bambu, rsa, sundial, font, photos, magic, resume, edge, github, linkedin, mail, awards');
                    return;
                }
                const target = args[0].toLowerCase();
                if (['lamp', 'linkedlamp', 'linked lamp', 'friendshiplamp'].includes(target)) {
                    document.getElementById("generic-iframe").src = "https://linkedlamp.com";
                    document.getElementById("generic-window-title").innerHTML = "Linked Lamp: Open-Source IoT Device";
                    const win = document.getElementById("generic-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Launched Linked Lamp in window.');
                } else if (['bambu', 'bambucontrol', '3dprinter', 'printer'].includes(target)) {
                    openNewTab("https://github.com/aarushmagic/BambuControl");
                    printToTerminal('Opened BambuControl repository in new tab.');
                } else if (['rsa', 'encryption'].includes(target)) {
                    document.getElementById("generic-iframe").src = "https://rsa.aarushmagic.com/preview";
                    document.getElementById("generic-window-title").innerHTML = "RSA Encryption";
                    const win = document.getElementById("generic-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Launched RSA Encryption preview.');
                } else if (['sundial', 'sundialmaker'].includes(target)) {
                    document.getElementById("generic-iframe").src = "https://sundial.aarushmagic.com/make/two";
                    document.getElementById("generic-window-title").innerHTML = "Sundial Maker";
                    const win = document.getElementById("generic-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Launched Sundial Maker.');
                } else if (['font', 'fontmaker', 'fonts'].includes(target)) {
                    document.getElementById("generic-iframe").src = "https://fonts.aarushmagic.com";
                    document.getElementById("generic-window-title").innerHTML = "Font Maker";
                    const win = document.getElementById("generic-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Launched Font Maker.');
                } else if (['photos', 'photo', 'carousel'].includes(target)) {
                    document.getElementById("generic-iframe").src = "https://photos.aarushmagic.com";
                    document.getElementById("generic-window-title").innerHTML = "Aarush's Photos";
                    const win = document.getElementById("generic-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Launched Photos.');
                } else if (['magic', 'aarushmagic'].includes(target)) {
                    openNewTab("https://aarushmagic.com");
                    printToTerminal('Opened Aarush Magic in new tab.');
                } else if (['resume'].includes(target)) {
                    document.getElementById("resumeIframe").src = "files/resume.pdf";
                    const win = document.getElementById("resume-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Opened Resume viewer.');
                } else if (['edge', 'bing', 'browser'].includes(target)) {
                    const win = document.getElementById("bing-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Opened Edge browser window.');
                } else if (['github'].includes(target)) {
                    openNewTab("https://github.com/aarushmagic/");
                    printToTerminal('Opened GitHub profile in new tab.');
                } else if (['linkedin'].includes(target)) {
                    openNewTab("https://www.linkedin.com/in/aarushl/");
                    printToTerminal('Opened LinkedIn profile in new tab.');
                } else if (['mail', 'email'].includes(target)) {
                    openNewTab("mailto:alanjharia@gmail.com");
                    printToTerminal('Opened email client.');
                } else if (['awards'].includes(target)) {
                    const win = document.getElementById("awards-folder");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal('Opened Awards folder.');
                } else if (target.startsWith('http://') || target.startsWith('https://')) {
                    document.getElementById("generic-iframe").src = args[0];
                    document.getElementById("generic-window-title").innerHTML = args[0];
                    const win = document.getElementById("generic-window");
                    win.style.display = 'flex';
                    win.style.zIndex = currentZIndex++;
                    printToTerminal(`Opened ${args[0]} in window.`);
                } else {
                    printToTerminal(`'${args[0]}' is not recognized as a launch target. Type 'projects' for a list of targets.`);
                }
                break;

            case 'openurl':
                let urlToOpen = args[0];
                if (!urlToOpen) {
                    printToTerminal('Usage: openurl <url>');
                    return;
                }
                if (urlToOpen.substring(0, 7) !== "http://" && urlToOpen.substring(0, 8) !== "https://") {
                    urlToOpen = "https://" + urlToOpen;
                }
                printToTerminal(urlToOpen + " opened in window");
                document.getElementById("generic-iframe").src = urlToOpen;
                document.getElementById("generic-window-title").innerHTML = `<i class="fa-solid fa-terminal" style="margin-right: 6px;"></i> ${urlToOpen}`;
                const windowElement = document.getElementById("generic-window");
                windowElement.style.display = 'flex';
                windowElement.style.zIndex = currentZIndex++;
                break;

            case 'whoami':
                printToTerminal(`
Aarush Lanjharia
=============================================================
Computer Science Student @ Georgia Institute of Technology
Concentration: Intelligence & Cybersecurity Threads

Background & Passions:
I build embedded hardware projects, IoT security tools, and interactive software.
When I am not coding, I love doing sleight-of-hand magic tricks, 3D printing,
and crafting origami and paper mechanics!

Website: https://aarushmagic.com
Email:   alanjharia@gmail.com
=============================================================`);
                break;

            case 'skills':
                printToTerminal(`
TECHNICAL SKILLS & EXPERTISE
-------------------------------------------------------------
• Programming Languages:
    C/C++ (Embedded / ESP32, Firmware, OOP)
    Python (Automation, Daemons, MQTT, Scripting)
    JavaScript / TypeScript (ES6+, DOM, Web APIs)
    HTML5 & CSS3 (Vanilla CSS, Modern Responsive UI)
    SQL & Relational Databases

• Systems & Protocols:
    IoT Architecture, MQTT, WebSockets, REST APIs
    ESP32 / Microcontrollers, Non-blocking Async firmware
    Over-The-Air (OTA) firmware update pipelines
    Access-Control Security & Levenshtein string matching

• Academic Background:
    Georgia Institute of Technology
    Computer Science (Threads: Intelligence & Cybersecurity)
-------------------------------------------------------------`);
                break;

            case 'awards':
                printToTerminal(`
HONORS & AWARDS
-------------------------------------------------------------
[2026] Innovation in Honors Award
       Georgia Tech John H. Martinson Honors Program
       Awarded for the BambuControl 3D printer access-control system.

[2023] Tom Morley Award in Multivariable Calculus
       Georgia Tech School of Mathematics
       Excellence and highest achievement in Multivariable Calculus.

[2022] Tom Morley Award in Linear Algebra
       Georgia Tech School of Mathematics
       Excellence and highest achievement in Linear Algebra.
-------------------------------------------------------------`);
                break;

            case 'contact':
                printToTerminal(`
CONTACT INFORMATION
-------------------------------------------------------------
• Email:    alanjharia@gmail.com  (Type "start mail" to compose)
• LinkedIn: https://linkedin.com/in/aarushl/ (Type "start linkedin")
• GitHub:   https://github.com/aarushmagic (Type "start github")
• Website:  https://aarushmagic.com (Type "start magic")
-------------------------------------------------------------`);
                break;

            case 'resume':
                document.getElementById("resumeIframe").src = "files/resume.pdf";
                const resumeWin = document.getElementById("resume-window");
                resumeWin.style.display = 'flex';
                resumeWin.style.zIndex = currentZIndex++;
                printToTerminal('Opened Resume viewer.');
                break;

            case 'systeminfo':
            case 'neofetch':
            case 'fastfetch':
            case 'ver':
            case 'version':
                const sysBanner = `
  ################  ################     OS: Windows 11 Pro x64 (Portfolio Edition)
  ################  ################     Host: Aarush Lanjharia's Interactive Desktop
  ################  ################     Kernel: WebOS 2.6.0 (Chromium DOM)
  ################  ################     Uptime: ${Math.floor((performance.now() / 60000))} minutes
                                         Shell: Windows Terminal / PowerShell 7.4
  ################  ################     Resolution: ${window.innerWidth}x${window.innerHeight}
  ################  ################     Theme: Modern Acrylic
  ################  ################     CPU: GT-CS Intelligence & Cyber Core (v2026)
  ################  ################     Memory: 64 MB / 1024 MB (JavaScript Heap)
                                         Status: System operational & online
                                         User: Aarush Lanjharia (Georgia Tech CS)
`;
                printToTerminal(sysBanner);
                break;

            case 'ipconfig':
            case 'ifconfig':
                const ipText = document.getElementById('wifi-tooltip')?.textContent?.replace('WiFi: ', '') || '192.168.1.142';
                printToTerminal(`
Windows IP Configuration

Wireless LAN adapter Wi-Fi:
   Connection-specific DNS Suffix  . : gatech.edu
   Link-local IPv6 Address . . . . . : fe80::d912:87ef:4411:b9a2%14
   IPv4 Address. . . . . . . . . . . : ${ipText}
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.1.1
   Status  . . . . . . . . . . . . . : Operational (Connected)
`);
                break;

            case 'ping':
                const host = args[0] || 'gatech.edu';
                printToTerminal(`Pinging ${host} [128.61.1.1] with 32 bytes of data:`);
                setTimeout(() => {
                    printToTerminal(`Reply from 128.61.1.1: bytes=32 time=8ms TTL=118`);
                }, 120);
                setTimeout(() => {
                    printToTerminal(`Reply from 128.61.1.1: bytes=32 time=9ms TTL=118`);
                }, 240);
                setTimeout(() => {
                    printToTerminal(`Reply from 128.61.1.1: bytes=32 time=7ms TTL=118`);
                }, 360);
                setTimeout(() => {
                    printToTerminal(`Reply from 128.61.1.1: bytes=32 time=8ms TTL=118\n\nPing statistics for ${host}:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),\nApproximate round trip times in milli-seconds:\n    Minimum = 7ms, Maximum = 9ms, Average = 8ms`);
                }, 480);
                break;

            case 'curl':
            case 'fetch':
                if (!args[0]) {
                    printToTerminal('Usage: curl <url>');
                    return;
                }
                const fetchUrl = args[0];
                printToTerminal(`Connecting to ${fetchUrl}...`);
                setTimeout(() => {
                    printToTerminal(`HTTP/1.1 200 OK\nContent-Type: text/html; charset=UTF-8\nServer: Cloudflare\n\n<!DOCTYPE html><html><head><title>${fetchUrl}</title></head><body>Success 200 OK</body></html>`);
                }, 300);
                break;

            case 'calc':
            case 'eval':
                if (!args[0]) {
                    printToTerminal('Usage: calc <expression> (e.g. calc 25 * 4 + 10, calc Math.sqrt(256))');
                    return;
                }
                try {
                    const expr = args.join(' ').replace(/\^/g, '**');
                    const sanitized = expr.replace(/[^0-9+\-*/().,% Math.PIEsincotaqrlogbx]/g, '');
                    const result = Function('"use strict"; return (' + sanitized + ')')();
                    printToTerminal(`Result: ${result}`);
                } catch (e) {
                    printToTerminal(`Math error: ${e.message}`);
                }
                break;

            case 'color':
            case 'theme':
                if (!args[0]) {
                    printToTerminal('Available themes: cmd, powershell, matrix, retro, cyberpunk, light, default\nUsage: color <theme>');
                    return;
                }
                const chosenTheme = args[0].toLowerCase();
                terminalWindow.classList.remove('theme-cmd', 'theme-powershell', 'theme-matrix', 'theme-retro', 'theme-cyberpunk', 'theme-light');
                if (['powershell', 'ps', 'blue'].includes(chosenTheme)) {
                    terminalWindow.classList.add('theme-powershell');
                    if (terminalTabTitle) terminalTabTitle.textContent = 'PowerShell';
                    printToTerminal('Switched to PowerShell theme.');
                } else if (['matrix', 'hacker', 'green'].includes(chosenTheme)) {
                    terminalWindow.classList.add('theme-matrix');
                    if (terminalTabTitle) terminalTabTitle.textContent = 'Matrix Terminal';
                    printToTerminal('Matrix theme active. Wake up, Neo...');
                } else if (['retro', 'amber', 'orange'].includes(chosenTheme)) {
                    terminalWindow.classList.add('theme-retro');
                    if (terminalTabTitle) terminalTabTitle.textContent = 'Amber CRT';
                    printToTerminal('Switched to Amber CRT theme.');
                } else if (['cyberpunk', 'neon', 'synthwave'].includes(chosenTheme)) {
                    terminalWindow.classList.add('theme-cyberpunk');
                    if (terminalTabTitle) terminalTabTitle.textContent = 'Cyberpunk CLI';
                    printToTerminal('Switched to Cyberpunk theme.');
                } else if (['light', 'white'].includes(chosenTheme)) {
                    terminalWindow.classList.add('theme-light');
                    if (terminalTabTitle) terminalTabTitle.textContent = 'Command Prompt';
                    printToTerminal('Switched to Light theme.');
                } else if (['cmd', 'default', 'dark'].includes(chosenTheme)) {
                    if (terminalTabTitle) terminalTabTitle.textContent = 'Command Prompt';
                    printToTerminal('Switched to default Command Prompt theme.');
                } else {
                    printToTerminal(`Unknown theme '${args[0]}'. Choose from: cmd, powershell, matrix, retro, cyberpunk, light.`);
                }
                break;

            case 'matrix':
                if (matrixInterval) {
                    clearInterval(matrixInterval);
                    matrixInterval = null;
                    printToTerminal('Matrix stream stopped.');
                } else {
                    printToTerminal('Initializing Matrix digital rain (type "matrix" or "cls" to stop)...');
                    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ';
                    let count = 0;
                    matrixInterval = setInterval(() => {
                        if (count++ > 25) {
                            clearInterval(matrixInterval);
                            matrixInterval = null;
                            return;
                        }
                        let line = '';
                        for (let j = 0; j < 40; j++) {
                            line += chars[Math.floor(Math.random() * chars.length)] + ' ';
                        }
                        printToTerminal(line, 'terminal-text-green');
                    }, 80);
                }
                break;

            case 'history':
                if (commandHistory.length === 0) {
                    printToTerminal('No command history.');
                } else {
                    let historyLines = commandHistory.map((cmd, i) => `  ${(i + 1).toString().padStart(3, ' ')}  ${cmd}`);
                    printToTerminal('Command History:\n' + historyLines.join('\n'));
                }
                break;

            case 'echo':
                let echoStr = args.join(' ');
                echoStr = echoStr.replace(/%USERNAME%/gi, 'Aarush')
                                 .replace(/%USERPROFILE%/gi, 'C:\\Users\\Aarush')
                                 .replace(/%OS%/gi, 'Windows_NT');
                printToTerminal(echoStr);
                break;

            case 'date':
                printToTerminal(new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
                break;

            case 'time':
                printToTerminal(new Date().toLocaleTimeString());
                break;

            case 'exit':
            case 'quit':
                terminalWindow.style.display = 'none';
                break;

            case 'restart':
            case 'reboot':
                location.reload();
                break;

            case 'shutdown':
                for (const tab of openedTabs) {
                    if (!tab.closed) {
                        tab.close();
                    }
                }
                openedTabs = [];
                window.location.replace('about:blank');
                break;

            case 'fullscreen':
                if (document.fullscreenEnabled) {
                    document.documentElement.requestFullscreen();
                }
                break;

            default:
                printToTerminal(`'${baseCommand}' is not recognized as an internal or external command,\noperable program or batch file. Type 'help' for available commands.`);
        }
    }

    const allKnownCommands = [
        'help', 'dir', 'ls', 'cd', 'pwd', 'tree', 'type', 'cat', 'projects',
        'skills', 'awards', 'whoami', 'contact', 'resume', 'start', 'open',
        'cls', 'clear', 'systeminfo', 'neofetch', 'ver', 'ipconfig', 'ping',
        'curl', 'calc', 'color', 'theme', 'matrix', 'history', 'echo',
        'date', 'time', 'fullscreen', 'restart', 'shutdown', 'exit', 'quit'
    ];

    terminalInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const command = terminalInput.value;
            printToTerminal(`${getCurrentPathString()}> ${command}`, 'terminal-line');
            executeCommand(command);
            terminalInput.value = '';
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
            const terminalContent = document.getElementById('terminal-content');
            if (terminalContent) {
                terminalContent.scrollTop = terminalContent.scrollHeight;
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (commandHistory.length > 0) {
                if (historyIndex < commandHistory.length - 1) {
                    historyIndex++;
                }
                terminalInput.value = commandHistory[commandHistory.length - 1 - historyIndex];
            }
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                terminalInput.value = commandHistory[commandHistory.length - 1 - historyIndex];
            } else if (historyIndex === 0) {
                historyIndex = -1;
                terminalInput.value = '';
            }
        } else if (event.key === 'Tab') {
            event.preventDefault();
            const val = terminalInput.value;
            const parts = val.split(/\s+/);
            if (parts.length === 1 && parts[0].length > 0) {
                const match = allKnownCommands.find(c => c.startsWith(parts[0].toLowerCase()));
                if (match) {
                    terminalInput.value = match + ' ';
                }
            } else if (parts.length > 1) {
                const prefix = parts[parts.length - 1].toLowerCase();
                const currDir = getCurrentDirectory();
                if (currDir && currDir.contents) {
                    const entries = Object.keys(currDir.contents);
                    const match = entries.find(e => e.toLowerCase().startsWith(prefix));
                    if (match) {
                        parts[parts.length - 1] = match;
                        terminalInput.value = parts.join(' ');
                    }
                }
            }
        }
    });

    const terminalContentBox = document.getElementById('terminal-content');
    if (terminalContentBox) {
        terminalContentBox.addEventListener('click', () => {
            terminalInput.focus();
        });
    }

    if (terminalMaximize) {
        terminalMaximize.addEventListener('click', () => {
            terminalWindow.classList.toggle('maximized');
            const icon = terminalMaximize.querySelector('i');
            if (terminalWindow.classList.contains('maximized')) {
                icon.className = 'fa-regular fa-clone';
                terminalMaximize.title = 'Restore Down';
            } else {
                icon.className = 'far fa-square';
                terminalMaximize.title = 'Maximize';
            }
        });
    }

    if (terminalMinimize) {
        terminalMinimize.addEventListener('click', () => {
            terminalWindow.style.display = 'none';
        });
    }

    // --- Window Dragging ... (rest of your JavaScript - keep all of it) ...
    let isDragging = false;
    let currentWindow = null;
    let offsetX, offsetY;

    function startDrag(e) {
        if (e.target.classList.contains('window-resize-handle')) return; // Don't drag from resize handle
        isDragging = true;
        currentWindow = e.target.closest('.window, .folder-view, .terminal-window, .bing-window'); // Include terminal window in draggable windows
        if (!currentWindow) return;

        windowContainer.style.pointerEvents = 'auto';
        currentWindow.style.zIndex = currentZIndex++;

        offsetX = e.clientX - currentWindow.offsetLeft;
        offsetY = e.clientY - currentWindow.offsetTop;

        document.addEventListener('mousemove', dragWindow);
        document.addEventListener('mouseup', stopDrag);
    }

    function dragWindow(e) {
        if (!isDragging || !currentWindow) return;
        currentWindow.style.left = e.clientX - offsetX + 'px';
        currentWindow.style.top = e.clientY - offsetY + 'px';
    }

    function stopDrag() {
        isDragging = false;
        currentWindow = null;
        windowContainer.style.pointerEvents = 'none';
        document.removeEventListener('mousemove', dragWindow);
        document.removeEventListener('mouseup', stopDrag);
    }

    document.querySelectorAll('.window-titlebar, .folder-view .window-titlebar, .terminal-window .window-titlebar, .bing-window .window-titlebar').forEach(titlebar => { // Include terminal window titlebar
        titlebar.addEventListener('mousedown', startDrag);
    });

    document.getElementById('bing-back').addEventListener('click', () => {
        document.getElementById('bing-iframe-box').contentWindow.history.back();
    })

    // --- Window Resizing ... (rest of your JavaScript - keep all of it) ...
    let isResizing = false;
    let currentResizeHandle = null;
    let initialWidth, initialHeight, initialX, initialY;

    function startResize(e) {
        isResizing = true;
        currentResizeHandle = e.target;
        currentWindow = e.target.closest('.window, .folder-view, .terminal-window, .bing-window'); // Include terminal window in resizable windows
        if (!currentWindow) return;

        windowContainer.style.pointerEvents = 'auto';
        currentWindow.style.zIndex = currentZIndex++;

        initialWidth = currentWindow.offsetWidth;
        initialHeight = currentWindow.offsetHeight;
        initialX = e.clientX;
        initialY = e.clientY;

        document.addEventListener('mousemove', resizeWindow);
        document.addEventListener('mouseup', stopResize);
    }

    function resizeWindow(e) {
        if (!isResizing || !currentWindow || !currentResizeHandle) return;

        let widthDiff = e.clientX - initialX;
        let heightDiff = e.clientY - initialY;

        if (currentResizeHandle.classList.contains('window-resize-e')) {
            currentWindow.style.width = initialWidth + widthDiff + 'px';
        } else if (currentResizeHandle.classList.contains('window-resize-w')) {
            currentWindow.style.width = initialWidth - widthDiff + 'px';
            currentWindow.style.left = parseFloat(currentWindow.style.left) + widthDiff + 'px'; // Keep right edge fixed
        } else if (currentResizeHandle.classList.contains('window-resize-n')) {
            currentWindow.style.height = initialHeight - heightDiff + 'px';
            currentWindow.style.top = parseFloat(currentWindow.style.top) + heightDiff + 'px'; // Keep bottom edge fixed
        } else if (currentResizeHandle.classList.contains('window-resize-s')) {
            currentWindow.style.height = initialHeight + heightDiff + 'px';
        } else if (currentResizeHandle.classList.contains('window-resize-nw')) {
            currentWindow.style.width = initialWidth - widthDiff + 'px';
            currentWindow.style.left = parseFloat(currentWindow.style.left) + widthDiff + 'px';
            currentWindow.style.height = initialHeight - heightDiff + 'px';
            currentWindow.style.top = parseFloat(currentWindow.style.top) + heightDiff + 'px';
        } else if (currentResizeHandle.classList.contains('window-resize-ne')) {
            currentWindow.style.width = initialWidth + widthDiff + 'px';
            currentWindow.style.height = initialHeight - heightDiff + 'px';
            currentWindow.style.top = parseFloat(currentWindow.style.top) + heightDiff + 'px';
        } else if (currentResizeHandle.classList.contains('window-resize-se')) {
            currentWindow.style.width = initialWidth + widthDiff + 'px';
            currentWindow.style.height = initialHeight + heightDiff + 'px';
        } else if (currentResizeHandle.classList.contains('window-resize-sw')) {
            currentWindow.style.width = initialWidth - widthDiff + 'px';
            currentWindow.style.left = parseFloat(currentWindow.style.left) + widthDiff + 'px';
            currentWindow.style.height = initialHeight + heightDiff + 'px';
        }
    }

    function stopResize() {
        isResizing = false;
        currentResizeHandle = null;
        currentWindow = null;
        windowContainer.style.pointerEvents = 'none';
        document.removeEventListener('mousemove', resizeWindow);
        document.removeEventListener('mouseup', stopResize);
    }

    resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', startResize);
    });

    // --- Icon Click Handlers ... (UPDATED to include Bing window) ...
    document.getElementsByClassName("fa-solid fa-envelope")[0].addEventListener('click', () => {
        openNewTab('mailto:alanjharia@gmail.com');
    })
    desktopIcons.forEach(icon => {
        icon.addEventListener('click', () => {
            const windowId = icon.getAttribute('data-window');
            const folderId = icon.getAttribute('data-folder');

            windows.forEach(win => win.style.display = 'none');
            folderViews.forEach(folder => folder.style.display = 'none');
            document.querySelectorAll('.terminal-window').forEach(termWin => termWin.style.display = 'none');

            if (windowId) {
                const windowElement = document.getElementById(windowId);
                if (windowElement) {
                    if (windowId === 'linkedin-window') {
                        openNewTab('https://www.linkedin.com/in/aarushl/', '_blank');
                        windowElement.style.display = 'none';
                    } else if (windowId === 'mail-window') {
                        openNewTab('mailto:alanjharia@gmail.com');
                        windowElement.style.display = 'none';
                    } else if (windowId === 'github-window') {
                        openNewTab('https://github.com/aarushmagic/', '_blank');
                        windowElement.style.display = 'none';
                    } else if (windowId === 'resume-window') {
                        document.getElementById("resumeIframe").src = "files/resume.pdf";  
                        windowElement.style.display = 'flex';
                        windowElement.style.zIndex = currentZIndex++;
                    } else if (windowId === 'terminal-window') {
                        windowElement.style.display = 'flex';
                        windowElement.style.zIndex = currentZIndex++;
                        initTerminalBanner();
                        setTimeout(() => terminalInput.focus(), 50);
                    } else {
                        windowElement.style.display = 'flex';
                        windowElement.style.zIndex = currentZIndex++;
                    }
                }
            } else if (folderId) {
                const folderElement = document.getElementById(folderId);
                if (folderElement) {
                    folderElement.style.display = 'flex';
                    folderElement.style.zIndex = currentZIndex++;
                }
            }
        });
    });

    const awardsList = document.getElementById('awards-list').getElementsByTagName("li");
    for (let i = 0; i < awardsList.length; i++) {
        awardsList[i].addEventListener('mouseenter', () => {
            let eachid = awardsList[i].dataset.name;
            imgToOpen = document.getElementById("img-iframe")
            imgToOpen.onerror = () => {
                document.getElementById("img-window").style.display = 'none';
            };
            imgToOpen.src = "awards/" + eachid + ".png"
            windowElement = document.getElementById("img-window")
            windowElement.style.display = 'flex';
            windowElement.style.zIndex = currentZIndex++;
            windowElement.style.left = Number(window.getComputedStyle(document.getElementById("awards-folder")).left.slice(0, -2)) + Number(window.getComputedStyle(document.getElementById("awards-folder")).width.slice(0, -2)) + 10 + "px";
        })
    }
    document.getElementById("awards-folder").addEventListener('mouseleave', () => {
        document.getElementById("img-window").style.display = 'none';
    })


    document.getElementById("magicButton").addEventListener('click', () => {
        openNewTab("https://aarushmagic.com")
    })
    document.getElementById("rsaButton").addEventListener('click', () => {
        iframeToOpen = document.getElementById("generic-iframe")
        document.getElementById("generic-iframe").src = "https://rsa.aarushmagic.com/preview"
        document.getElementById("generic-window-title").innerHTML = "RSA Encryption"
        const windowElement = document.getElementById("generic-window");
        windowElement.style.display = 'flex';
        windowElement.style.zIndex = currentZIndex++;
    })
    document.getElementById("sundialButton").addEventListener('click', () => {
        document.getElementById("generic-iframe").src = "https://sundial.aarushmagic.com/make/two"
        document.getElementById("generic-window-title").innerHTML = "Sundial Maker";
        const windowElement = document.getElementById("generic-window");
        windowElement.style.display = 'flex';
        windowElement.style.zIndex = currentZIndex++;
    });
    document.getElementById("fontButton").addEventListener('click', () => {
        iframeToOpen = document.getElementById("generic-iframe")
        document.getElementById("generic-iframe").src = "https://fonts.aarushmagic.com"
        document.getElementById("generic-window-title").innerHTML = "Font Maker"
        const windowElement = document.getElementById("generic-window");
        windowElement.style.display = 'flex';
        windowElement.style.zIndex = currentZIndex++;
    })
    document.getElementById("imageButton").addEventListener('click', () => {
        iframeToOpen = document.getElementById("generic-iframe")
        document.getElementById("generic-iframe").src = "https://photos.aarushmagic.com"
        document.getElementById("generic-window-title").innerHTML = "Aarush's Photos"
        const windowElement = document.getElementById("generic-window");
        windowElement.style.display = 'flex';
        windowElement.style.zIndex = currentZIndex++;
    })
    document.getElementById("lampButton").addEventListener('click', () => {
        iframeToOpen = document.getElementById("generic-iframe")
        document.getElementById("generic-iframe").src = "https://linkedlamp.com"
        document.getElementById("generic-window-title").innerHTML = "Linked Lamp: Open-Source IoT Device"
        const windowElement = document.getElementById("generic-window");
        windowElement.style.display = 'flex';
        windowElement.style.zIndex = currentZIndex++;
    })
    document.getElementById("bambuButton").addEventListener('click', () => {
        openNewTab("https://github.com/aarushmagic/BambuControl")
    })

    // --- Close Button Handlers ... (rest of your JavaScript - keep all of it) ...
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const windowIdToClose = button.getAttribute('data-window');
            const folderIdToClose = button.getAttribute('data-folder');

            if (windowIdToClose) {
                const windowToClose = document.getElementById(windowIdToClose);
                if (windowToClose) {
                    windowToClose.style.display = 'none';
                }
            } else if (folderIdToClose) {
                const folderToClose = document.getElementById(folderIdToClose);
                if (folderToClose) {
                    folderToClose.style.display = 'none';
                }
            }
        });
    });

    // --- Start Button and Shutdown/Restart Functionality ---
    let startMenuVisible = false;

    startButton.addEventListener('click', (event) => {
        startMenuVisible = !startMenuVisible;
        startMenu.style.display = startMenuVisible ? 'flex' : 'none';
        event.stopPropagation(); // Prevent document click from immediately closing it
    });

    document.addEventListener('click', (event) => {
        if (startMenuVisible && !startButton.contains(event.target) && !startMenu.contains(event.target)) {
            startMenu.style.display = 'none';
            startMenuVisible = false;
        }
    });

    restartOption.addEventListener('click', () => {
        location.reload(); // Reloads the page (simulates restart)
    });

    // --- More Robust Shutdown (Closing all related tabs) ---
    let openedTabs = []; // Keep track of opened tabs

    // Example of opening a new tab and adding it to the list:
    function openNewTab(url) {
        const newTab = window.open(url, '_blank');
        openedTabs.push(newTab);
    }

    shutdownOption.addEventListener('click', () => {
        // Close all tabs in the openedTabs array
        for (const tab of openedTabs) {
            if (!tab.closed) { // Check if already closed
                tab.close();
            }
        }
        openedTabs = []; // Clear the array

        window.location.replace('about:blank'); // Close the main window
    });

    // --- Search Bar Functionality ... (UPDATED to include Bing in search results) ...
    searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            const searchTerm = searchInput.value.toLowerCase().trim();
            if (!searchTerm) return; // Don't search if empty

            windows.forEach(win => win.style.display = 'none'); // Hide all windows
            folderViews.forEach(folder => folder.style.display = 'none'); // Hide all folders
            document.querySelectorAll('.terminal-window').forEach(termWin => termWin.style.display = 'none'); // Hide terminal windows too

            let foundMatch = false;

            desktopIcons.forEach(icon => { // Search icon names too
                if (icon.textContent.toLowerCase().includes(searchTerm)) {
                    const windowId = icon.getAttribute('data-window');
                    const folderId = icon.getAttribute('data-folder');
                    if (windowId) {
                        document.getElementById(windowId).style.display = 'flex';
                        document.getElementById(windowId).style.zIndex = currentZIndex++;
                        if (windowId === 'resume-window') {
                            document.getElementById("resumeIframe").src = "files/resume.pdf";
                            foundMatch = true;
                        }
                    } else if (folderId) {
                        document.getElementById(folderId).style.display = 'flex';
                        document.getElementById(folderId).style.zIndex = currentZIndex++;
                        foundMatch = true;
                    }
                }
            });

            // Search Resume ... (rest of your JavaScript - keep all of it) ...
            const resumeContent = document.getElementById('resume-window').querySelector('.window-content').textContent.toLowerCase();
            if (resumeContent.includes(searchTerm)) {
                document.getElementById("resumeIframe").src = "files/resume.pdf";
                document.getElementById('resume-window').style.display = 'flex';
                document.getElementById('resume-window').style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            // Search LinkedIn, GitHub, Awards, Certifications (rest of your search logic - keep all of it) ...
            const linkedinContent = document.getElementById('linkedin-window').querySelector('.window-content').textContent.toLowerCase();
            if (linkedinContent.includes(searchTerm) || "linkedin".includes(searchTerm)) {
                openNewTab("https://www.linkedin.com/in/aarushl/")
                document.getElementById("linkedin-window").style.display = 'none';
                foundMatch = true;
            }

            const githubContent = document.getElementById('github-window').querySelector('.window-content').textContent.toLowerCase();
            if (githubContent.includes(searchTerm) || "github".includes(searchTerm)) {
                openNewTab("https://github.com/aarushmagic/")
                document.getElementById("github-window").style.display = 'none';
                foundMatch = true;
            }

            const awardsItems = document.querySelectorAll('#awards-folder .folder-content li');
            awardsItems.forEach(item => {
                if (item.textContent.toLowerCase().includes(searchTerm)) {
                    document.getElementById('awards-folder').style.display = 'flex';
                    document.getElementById('awards-folder').style.zIndex = currentZIndex++;
                    foundMatch = true;
                }
            });

            const certificationsItems = document.querySelectorAll('#certifications-folder .folder-content li');
            certificationsItems.forEach(item => {
                if (item.textContent.toLowerCase().includes(searchTerm)) {
                    document.getElementById('certifications-folder').style.display = 'flex';
                    document.getElementById('certifications-folder').style.zIndex = currentZIndex++;
                    foundMatch = true;
                }
            });

            // Search Bing (basic check - you can refine this)
            if (["bing", "search", "browser", "edge"].includes(searchTerm)) {
                document.getElementById('bing-window').style.display = 'flex';
                document.getElementById('bing-window').style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            if (["magic", "tricks", "cards"].includes(searchTerm)) {
                openNewTab("https://aarushmagic.com")
                foundMatch = true;
            }

            if (["sundial"].includes(searchTerm)) {
                iframeToOpen = document.getElementById("generic-iframe")
                document.getElementById("generic-iframe").src = "https://sundial.aarushmagic.com/make/two"
                document.getElementById("generic-window-title").innerHTML = "Sundial Maker"
                const windowElement = document.getElementById("generic-window");
                windowElement.style.display = 'flex';
                windowElement.style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            if (["rsa", "encryption", "encrypter", "key"].includes(searchTerm)) {
                iframeToOpen = document.getElementById("generic-iframe")
                document.getElementById("generic-iframe").src = "https://rsa.aarushmagic.com/preview"
                document.getElementById("generic-window-title").innerHTML = "RSA Encryption"
                const windowElement = document.getElementById("generic-window");
                windowElement.style.display = 'flex';
                windowElement.style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            if (["font", "handwriting"].includes(searchTerm)) {
                iframeToOpen = document.getElementById("generic-iframe")
                document.getElementById("generic-iframe").src = "https://fonts.aarushmagic.com"
                document.getElementById("generic-window-title").innerHTML = "Font Maker"
                const windowElement = document.getElementById("generic-window");
                windowElement.style.display = 'flex';
                windowElement.style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            if (["photos", "photo", "picture", "pictures", "memories"].includes(searchTerm)) {
                iframeToOpen = document.getElementById("generic-iframe")
                document.getElementById("generic-iframe").src = "https://photos.aarushmagic.com"
                document.getElementById("generic-window-title").innerHTML = "Aarush's Photos"
                const windowElement = document.getElementById("generic-window");
                windowElement.style.display = 'flex';
                windowElement.style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            if (["lamp", "linked lamp", "linkedlamp", "iot", "friendship lamp"].some(k => searchTerm.includes(k) || k.includes(searchTerm))) {
                iframeToOpen = document.getElementById("generic-iframe")
                document.getElementById("generic-iframe").src = "https://linkedlamp.com"
                document.getElementById("generic-window-title").innerHTML = "Linked Lamp: Open-Source IoT Device"
                const windowElement = document.getElementById("generic-window");
                windowElement.style.display = 'flex';
                windowElement.style.zIndex = currentZIndex++;
                foundMatch = true;
            }

            if (["bambu", "bambucontrol", "3d printer", "printer", "security"].some(k => searchTerm.includes(k) || k.includes(searchTerm))) {
                openNewTab("https://github.com/aarushmagic/BambuControl")
                foundMatch = true;
            }

            if (!foundMatch) {
                searchInput.style.color = "#cc0000"
                setTimeout(() => {
                    searchInput.style.color = "#555";
                }, "500");
            } else {
                searchInput.value = ""
            }
        }
    });

    // --- Bing Window iframe Height Fix ---
    function adjustIframeHeight() {
        const bingWindow = document.getElementById('bing-window');
        const windowContent = bingWindow.querySelector('.window-content');
        const iframe = windowContent.querySelector('iframe');

        // Calculate available height for the iframe:
        const windowHeight = bingWindow.offsetHeight;
        const titlebarHeight = bingWindow.querySelector('.window-titlebar').offsetHeight;
        const availableHeight = windowHeight - titlebarHeight;

        iframe.style.height = availableHeight + 'px';
    }

    // Call adjustIframeHeight initially and on window resize
    adjustIframeHeight();
    window.addEventListener('resize', adjustIframeHeight);

    // Call adjustIframeHeight when the Bing window is opened or resized
    const bingWindow = document.getElementById('bing-window');
    const bingResizeObserver = new ResizeObserver(adjustIframeHeight);
    bingResizeObserver.observe(bingWindow);
    // --- Date and Time Display and Calendar Popup (UPDATED - Rebuilt Calendar Generation) ---
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const dateString = now.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        timeDisplayTime.textContent = timeString;
        timeDisplayDate.textContent = dateString;
    }

    updateTime();
    setInterval(updateTime, 1000);

    function generateCalendar() {
        calendarDays.innerHTML = ''; // Clear previous days - VERY IMPORTANT!
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        calendarHeader.textContent = new Date(currentYear, currentMonth).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

        const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
        const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        // Add empty days for the start of the month to align with the correct weekday
        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyDay = document.createElement('span');
            emptyDay.className = 'calendar-day-empty';
            calendarDays.appendChild(emptyDay);
        }

        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('span');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            if (day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()) {
                dayElement.classList.add('today');
            }
            calendarDays.appendChild(dayElement);
        }
    }

    generateCalendar();

    taskbarTime.addEventListener('click', () => {
        calendarVisible = !calendarVisible;
        calendarPopup.style.display = calendarVisible ? 'flex' : 'none';
        if (calendarVisible) {
            generateCalendar(); // Regenerate calendar when showing
        }
    });

    document.addEventListener('click', (event) => {
        if (calendarVisible && !taskbarTime.contains(event.target) && !calendarPopup.contains(event.target)) {
            calendarPopup.style.display = 'none';
            calendarVisible = false;
        }
    });

    if (navigator.connection) {
        const connection = navigator.connection;
        wifiIcon.addEventListener('mouseover', async () => {  // Make listener async
            try {
                const response = await fetch('https://api.ipify.org?format=json'); // Fetch IP
                const data = await response.json();
                const ipAddress = data.ip;
                wifiTooltipText.textContent = `WiFi: ${ipAddress}`;
            } catch (error) {
                wifiTooltipText.textContent = 'WiFi: Not Available';
            }
        });
    } else {
        if (!navigator.onLine) {
            wifiTooltipText.textContent = 'WiFi: Offline';
        } else {
            wifiTooltipText.textContent = 'WiFi Info: Not Available';
        }
    }

    navigator.permissions.query({ name: 'geolocation' })
        .then(function (result) {
            if (result.state === 'granted') {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(position => {
                        const latitude = position.coords.latitude;
                        const longitude = position.coords.longitude;

                        // Basic reverse geocoding (replace with a proper service for real apps)
                        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`)
                            .then(response => response.json())
                            .then(data => {
                                const city = data.address.city || data.address.town || data.address.village || 'Unknown City';
                                const region = data.address.state || data.address.country || 'Unknown Region';
                                locationTooltipText.textContent = `Location: ${city}, ${region}`;
                            })
                            .catch(error => {
                                locationTooltipText.textContent = 'Location: Error getting location';
                            });

                    })
                }
            } else {
                fetch("https://ipapi.co/json/")
                    .then(response => response.json())
                    .then(data => {
                        let latitude = data.latitude;
                        let longitude = data.longitude;
                        // Basic reverse geocoding (replace with a proper service for real apps)
                        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`)
                            .then(response => response.json())
                            .then(data => {
                                const city = data.address.city || data.address.town || data.address.village || 'Unknown City';
                                const region = data.address.state || data.address.country || 'Unknown Region';
                                document.getElementById('location-tooltip').textContent = `Location: ${city}, ${region}`;
                            })
                    })
                    .catch(err => {
                        if (navigator.geolocation) {
                            navigator.geolocation.getCurrentPosition(position => {
                                const latitude = position.coords.latitude;
                                const longitude = position.coords.longitude;
                                // Basic reverse geocoding (replace with a proper service for real apps)
                                fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`)
                                    .then(response => response.json())
                                    .then(data => {
                                        const city = data.address.city || data.address.town || data.address.village || 'Unknown City';
                                        const region = data.address.state || data.address.country || 'Unknown Region';
                                        locationTooltipText.textContent = `Location: ${city}, ${region}`;
                                    })
                                    .catch(error => {
                                        locationTooltipText.textContent = 'Location: Error getting location';
                                    });

                            }, error => {
                                locationTooltipText.textContent = 'Location: Location access denied';
                            });
                        } else {
                            locationTooltipText.textContent = 'Location: Geolocation not supported';
                        }
                    });

            }
        })

    if (navigator.getBattery) {
        navigator.getBattery().then(battery => {
            function updateBatteryInfo() {
                const batteryLevel = Math.round(battery.level * 100);
                batteryTooltipText.textContent = `Battery: ${batteryLevel}% - ${battery.charging ? 'Charging' : ''}`;
                const batteryIconElement = batteryIcon.querySelector('i'); // Get the <i> element
                if (batteryIconElement) { // Check if the <i> element exists to avoid errors
                    if (batteryLevel > 87) {
                        batteryIconElement.className = 'fas fa-battery-full'
                    } else if (batteryLevel > 62) {
                        batteryIconElement.className = "fa-solid fa-battery-three-quarters"
                    } else if (batteryLevel > 37) {
                        batteryIconElement.className = "fa-solid fa-battery-half"
                    } else if (batteryLevel > 12) {
                        batteryIconElement.className = "fa-solid fa-battery-quarter"
                    } else {
                        batteryIconElement.className = "fa-solid fa-battery-empty"
                    }
                }
            }
            updateBatteryInfo();
            battery.addEventListener('chargingchange', updateBatteryInfo);
            battery.addEventListener('levelchange', updateBatteryInfo);
        }).catch(error => {
            batteryTooltipText.textContent = 'Battery Info: Not Available';
        });
    } else {
        batteryTooltipText.textContent = 'Battery Info: Not Available';
    }

    // --- Notification Functionality ---
    let commitsArr = []
    const owner = "aarushmagic"; // e.g., "octocat"
    const repo = "home-page";  // e.g., "Hello-World"
    const token = ""; // Optional, for private repos or higher rate limit

    async function getRecentCommitDescriptions() {
        const url = `https://api.github.com/repos/${owner}/${repo}/commits`;

        try {
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const response = await fetch(url, { headers });

            if (!response.ok) {
                throw new Error(`GitHub API error: ${response.status}`);
            }

            const commits = await response.json();
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

            // Filter commits from the last year
            const recentCommits = commits
                .filter(commit => new Date(commit.commit.author.date) >= oneYearAgo)
                .slice(0, 5); // Take only the first 5 commits

            recentCommits.reverse();
            return recentCommits;
        } catch (error) {
            return [];
        }
    }
    getRecentCommitDescriptions().then(descriptions => {
        commitsArr = descriptions;
        displayNotifications(descriptions);
    });

    function displayNotifications(commits) {
        notificationList.innerHTML = ''; // Clear existing notifications

        if (commits.length === 0) {
            const noUpdatesMessage = document.createElement('div');
            noUpdatesMessage.className = 'notification-item';
            noUpdatesMessage.textContent = 'No recent updates in the last year.';
            notificationList.appendChild(noUpdatesMessage);
            return;
        }

        commits.forEach(commit => {
            const message = commit.commit.message;
            const date = new Date(commit.commit.author.date).toLocaleDateString();

            const notificationItem = document.createElement('div');
            notificationItem.className = 'notification-item';
            notificationItem.innerHTML = `
                <b>${date}</b>: ${message}
            `;
            notificationList.appendChild(notificationItem);
        });
    }

    notificationIcon.addEventListener('click', (event) => {
        notificationVisible = !notificationVisible;
        notificationPopup.style.display = notificationVisible ? 'flex' : 'none';
        if (notificationVisible) {
            displayNotifications(commitsArr)
        }
        event.stopPropagation();
    });

    document.addEventListener('click', (event) => {
        if (notificationVisible && !notificationIcon.contains(event.target) && !notificationPopup.contains(event.target)) {
            notificationPopup.style.display = 'none';
            notificationVisible = false;
        }
    });
});