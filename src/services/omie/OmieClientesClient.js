var XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;
require('dotenv').config();

const APP_KEY = process.env.OMIE_APP_KEY;
const APP_SECRET = process.env.OMIE_APP_SECRET;

class OmieClientesClient {
  constructor() {
    this._EndPoint = "https://app.omie.com.br/api/v1/geral/clientes/";
  }

  _Call(method, param) {
    console.log(JSON.stringify({ 
      call: method, 
      app_key: APP_KEY, 
      app_secret: APP_SECRET, 
      param: (param) ? param : [] 
    }));

    return new Promise((resolve, reject) => {
      var server = new XMLHttpRequest();
      
      server.open("POST", this._EndPoint, true);
      server.setRequestHeader("Content-Type", "application/json");
      
      var req = JSON.stringify({ 
        call: method, 
        app_key: APP_KEY, 
        app_secret: APP_SECRET, 
        param: (param) ? param : [] 
      });
      
      server.onreadystatechange = function () {
        if (server.readyState != 4) return;

        if (server.status != 200) {
          reject(`AJAX error ${server.status}: ${server.statusText}`);
        } else {
          try {
            const response = JSON.parse(server.responseText);
            resolve(response);
          } catch (e) {
            resolve(server.responseText);
          }
        }
        server = null;
      }
      server.send(req);
    });
  }

  async ListarClientesResumido(params) {
    return await this._Call("ListarClientesResumido", [params || {}]);
  }

  async ConsultarCliente(params) {
    return await this._Call("ConsultarCliente", [params]);
  }

  async IncluirCliente(params) {
    return await this._Call("IncluirCliente", [params]);
  }

  async AlterarCliente(params) {
    return await this._Call("AlterarCliente", [params]);
  }

  async ExcluirCliente(params) {
    return await this._Call("ExcluirCliente", [params]);
  }
}

module.exports = OmieClientesClient;