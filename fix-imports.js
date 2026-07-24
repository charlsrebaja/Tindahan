const fs = require('fs');
const path = require('path');

function replaceAuth(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            replaceAuth(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes('import { auth } from "@/lib/auth.config"')) {
                content = content.replace(/import \{ auth \} from "@\/lib\/auth\.config"/g, 'import { auth } from "@/lib/auth"');
                fs.writeFileSync(fullPath, content);
                console.log('Fixed', fullPath);
            }
        }
    }
}
replaceAuth(path.join(__dirname, 'src'));
