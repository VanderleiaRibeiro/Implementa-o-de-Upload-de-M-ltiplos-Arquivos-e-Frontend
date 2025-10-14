const enviarBtn = document.getElementById("enviarBtn");
const messageBox = document.getElementById("messageBox");
const arquivoInput = document.getElementById("arquivoInput");

enviarBtn.addEventListener("click", enviarArquivos);

function exibirMensagem(mensagem, tipo) {
  messageBox.textContent = mensagem;
  messageBox.className = `message-box ${tipo}`;
  messageBox.style.display = "block";
}

function limparMensagem() {
  messageBox.textContent = "";
  messageBox.className = "message-box";
  messageBox.style.display = "none";
}

async function enviarArquivos() {
  limparMensagem();
  enviarBtn.disabled = true;
  enviarBtn.textContent = "Enviando...";

  try {
    const arquivos = arquivoInput.files;

    if (arquivos.length === 0) {
      exibirMensagem("⚠️ Nenhum arquivo selecionado.", "alert");
      return;
    }

    const formData = new FormData();

    for (const arquivoAtual of arquivos) {
      formData.append("meusArquivos", arquivoAtual);
    }

    const response = await fetch("http://localhost:3000/upload", {
      method: "POST",
      body: formData,
    });

    if (response.ok) {
      const result = await response.json();
      exibirMensagem(
        `✅ ${result.mensagem || "Upload realizado com sucesso!"}`,
        "success"
      );
    } else {
      const errorData = await response.json();
      exibirMensagem(
        `❌ ${errorData.erro || "Falha no upload"}: ${
          errorData.detalhes || "Erro desconhecido"
        }`,
        "error"
      );
    }
  } catch (error) {
    console.error("Erro de requisição:", error);
    exibirMensagem(
      `❌ Erro de conexão com o servidor. Verifique se o servidor está rodando.`,
      "error"
    );
  } finally {
    enviarBtn.disabled = false;
    enviarBtn.textContent = "Enviar Arquivos";
  }
}
