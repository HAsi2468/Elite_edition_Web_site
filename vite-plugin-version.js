import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function versionPlugin() {
  const getPkgVersion = () => {
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
      return pkg.version || '2.8.0';
    } catch {
      return '2.8.0';
    }
  };

  return {
    name: 'vite-plugin-version',
    buildStart() {
      let commitHash = 'unknown';
      try {
        commitHash = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
      } catch (e) {
        // Fallback
      }

      const versionData = {
        version: Date.now(),
        releaseVersion: `v${getPkgVersion()}`,
        releaseName: `v${getPkgVersion()} — ERP-Core Orchestrator Autonomous AI Operations Suite`,
        gitCommit: commitHash,
        buildTime: new Date().toISOString(),
      };

      const publicDir = path.resolve(__dirname, 'public');
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }
      fs.writeFileSync(path.join(publicDir, 'version.json'), JSON.stringify(versionData, null, 2));
    },
    closeBundle() {
      let commitHash = 'unknown';
      try {
        commitHash = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
      } catch (e) {
        // Fallback
      }

      const versionData = {
        version: Date.now(),
        releaseVersion: `v${getPkgVersion()}`,
        releaseName: `v${getPkgVersion()} — ERP-Core Orchestrator Autonomous AI Operations Suite`,
        gitCommit: commitHash,
        buildTime: new Date().toISOString(),
      };

      const distDir = path.resolve(__dirname, 'dist');
      if (fs.existsSync(distDir)) {
        fs.writeFileSync(path.join(distDir, 'version.json'), JSON.stringify(versionData, null, 2));
        // Stamp dist/sw.js with the current build version so mobile PWAs immediately detect & clean old caches
        const distSwPath = path.join(distDir, 'sw.js');
        if (fs.existsSync(distSwPath)) {
          let swContent = fs.readFileSync(distSwPath, 'utf8');
          swContent = swContent.replace(
            /const CACHE_VERSION = ['"][^'"]+['"];/,
            `const CACHE_VERSION = 'v${getPkgVersion()}-${commitHash}-${versionData.version}';`
          );
          fs.writeFileSync(distSwPath, swContent);
        }
      }
    }
  };
}
