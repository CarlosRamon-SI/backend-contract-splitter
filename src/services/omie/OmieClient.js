var XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;
require('dotenv').config();

const APP_KEY = process.env.OMIE_APP_KEY;
const APP_SECRET = process.env.OMIE_APP_SECRET;

class OmieClient {
  constructor() {
    this._EndPoint = "https://app.omie.com.br/api/v1/financas/contapagar/";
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
        // delete server;
        server = null;
      }
      server.send(req);
    });
  }

  async IncluirContaPagar(conta_pagar_cadastro) {
    return await this._Call("IncluirContaPagar", [conta_pagar_cadastro]);
  }

  async IncluirContaPagarPorLote(conta_pagar_lote) {
    return await this._Call("IncluirContaPagarPorLote", [conta_pagar_lote]);
  }
}

module.exports = OmieClient;