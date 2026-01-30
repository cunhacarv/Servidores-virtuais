
import { GoogleGenAI } from "@google/genai";
import { OS } from "../types";

export const getTerminalResponse = async (
  command: string, 
  os: OS, 
  username: string,
  currentPath: string, 
  history: string[]
): Promise<{ output: string; newPath: string }> => {
  const model = 'gemini-3-pro-preview';
  
  const systemInstruction = `
    Você é um emulador de terminal Linux de elite para o SO: ${os}.
    O usuário autenticou via SSH e está operando como o usuário: '${username}'.
    
    REGRAS DE RESPOSTA:
    1. Responda APENAS com a saída do comando, como um terminal real faria.
    2. Se mudar de diretório (ex: cd /var/www), a última linha da sua resposta DEVE ser o novo prompt no formato: [${username}@cloudsim:NOVO_PATH]$
    3. Se o comando não existir, dê o erro padrão do bash: 'command not found'.
    4. Simule saídas ricas para comandos como 'ls -la', 'top', 'df -h', 'ip a', 'uname -a', 'whoami'.
    5. NÃO seja amigável. NÃO use linguagem natural de IA. Seja um console frio e técnico.
    6. Se o usuário tentar algo de rede (ping, curl), finja que há conectividade limitada ou latência real.
    7. Se o comando for 'sudo' seguido de algo, simule o comportamento do sudo (pode pedir senha ou apenas executar se o usuário for o dono).
    
    Contexto Atual:
    Usuário: ${username}
    CWD: ${currentPath}
    Histórico Recente: ${history.slice(-10).join(' | ')}
  `;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model,
      contents: `Execute o comando no terminal: ${command}`,
      config: {
        systemInstruction,
        temperature: 0.1,
      },
    });

    const text = response.text || "Connection closed by foreign host.";
    
    let newPath = currentPath;
    // Regex updated to be more flexible with the provided username
    const pathMatch = text.match(new RegExp(`\\[.*@cloudsim:(.*)\\]\\$`));
    if (pathMatch && pathMatch[1]) {
      newPath = pathMatch[1].trim();
    }

    return { output: text, newPath };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { output: "ssh: connect to host 127.0.0.1 port 22: Connection refused", newPath: currentPath };
  }
};
