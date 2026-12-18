const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldLogic = `      } catch (apiErr: any) {
        if (retries > 0 && (apiErr.status === 429 || apiErr.status === 503 || (apiErr.message && (apiErr.message.includes('429') || apiErr.message.includes('503'))))) {
          console.log(\`Model \${model} returned \${apiErr.status || 503}. Retrying in \${delay}ms...\`);
          await new Promise(res => setTimeout(res, delay));
          delay *= 2;
          retries--;
          // Fallback to simpler model if thinking/pro is failing
          if (retries === 0 && config.thinkingConfig) {
             delete config.thinkingConfig;
             model = 'gemini-3.6-flash';
          }
        } else {
          throw apiErr;
        }
      }`;

const newLogic = `      } catch (apiErr: any) {
        const isQuota = apiErr.message && (apiErr.message.toLowerCase().includes('quota') || apiErr.message.toLowerCase().includes('resource_exhausted'));
        const isTransient = apiErr.status === 429 || apiErr.status === 503 || (apiErr.message && (apiErr.message.includes('429') || apiErr.message.includes('503')));
        
        if (isQuota && config.thinkingConfig) {
           console.log(\`Quota exceeded for \${model}. Falling back immediately to gemini-3.6-flash...\`);
           delete config.thinkingConfig;
           model = 'gemini-3.6-flash';
           retries--; // trigger immediate retry with flash
        } else if (retries > 0 && (isTransient || isQuota)) {
          console.log(\`Model \${model} returned error. Retrying in \${delay}ms...\`);
          await new Promise(res => setTimeout(res, delay));
          delay *= 2;
          retries--;
          if (retries === 0 && config.thinkingConfig) {
             delete config.thinkingConfig;
             model = 'gemini-3.6-flash';
          }
        } else {
          throw apiErr;
        }
      }`;

if (code.includes(oldLogic)) {
    code = code.replace(oldLogic, newLogic);
    fs.writeFileSync('server.ts', code);
    console.log("Success");
} else {
    console.log("Old logic not found.");
}
