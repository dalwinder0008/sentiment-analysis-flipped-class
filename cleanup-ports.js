import { execSync } from 'child_process';
import { platform } from 'os';
import { existsSync } from 'fs';

try {
  if (platform() === 'win32') {
    // Kill processes using ports 3000 and 24678 on Windows
    try {
      execSync('for /f "tokens=5" %a in (\'netstat -ano ^| findstr :3000 ^| findstr LISTENING\') do taskkill /f /pid %a', { stdio: 'inherit' });
    } catch (e) {
      // Ignore errors if no process found
    }
    try {
      execSync('for /f "tokens=5" %a in (\'netstat -ano ^| findstr :24678 ^| findstr LISTENING\') do taskkill /f /pid %a', { stdio: 'inherit' });
    } catch (e) {
      // Ignore errors if no process found
    }
  }
  console.log('[Cleanup] Port cleanup completed');
  
  // Auto-install missing dependencies permanently fix
  if (!existsSync('./node_modules/canvas-confetti')) {
    console.log('[Auto-Install] Missing packages detected. Installing them now, please wait...');
    execSync('npm install', { stdio: 'inherit' });
    console.log('[Auto-Install] Installation complete!');
  }
} catch (error) {
  console.log('[Cleanup] No processes to clean up');
}