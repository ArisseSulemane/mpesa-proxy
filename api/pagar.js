
// api/pagar.js
export default async function handler(req, res) {
    // Configura os cabeçalhos para permitir que o Blogger (CORS) aceda a esta função
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    // Responde a requisições de pré-verificação (Preflight)
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method === 'POST') {
        // No Vercel, o body já vem como objeto se o Content-Type for JSON
        const { numero, valor, carteira } = req.body;

        try {
            // Comunicação servidor-para-servidor com a Paygate
            const response = await fetch('https://paygate.misales.co.mz/v1x/c2b.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ 
                    numero: numero, 
                    valor: valor, 
                    carteira: carteira 
                })
            });

            const data = await response.json();
            
            // Retorna o resultado da Paygate para o seu site no Blogger
            return res.status(200).json(data);
        } catch (error) {
            console.error('Erro na API:', error);
            return res.status(500).json({ status: 'erro', message: 'Erro na comunicação com M-Pesa' });
        }
    }

    res.status(405).json({ message: 'Método não permitido' });
}
