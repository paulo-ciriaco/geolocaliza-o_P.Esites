
const apiKey = "be648905e21fd924c6a87634f1091e8a";


navigator.geolocation.getCurrentPosition(success, error);

function success(pos) {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    
    const map = L.map('map').setView([lat, lon], 4);

    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    
    const userMarker = L.marker([lat, lon]).addTo(map);
    userMarker.bindPopup("<b>Sua localização</b>").openPopup();

    
    const locais = [
        { nome: "São Paulo", lat: -23.5505, lon: -46.6333 },
        { nome: "Rio de Janeiro", lat: -22.9068, lon: -43.1729 },
        { nome: "Aracaju", lat: -10.9472, lon: -37.0731 }
    ];

   
    locais.forEach(local => {
        adicionarMarcador(map, local.lat, local.lon, local.nome);
    });


    map.on('click', async function(e) {
        const { lat, lng } = e.latlng;
        const dados = await buscarClima(lat, lng);

        if (dados) {
            const clima = dados.weather[0].description;
            const temp = dados.main.temp;
            const umidade = dados.main.humidity;
            const cidade = dados.name || "Local Desconhecido";

            const popup = `
                <b>${cidade}</b><br>
                🌡️ Temperatura: ${temp} °C<br>
                💧 Umidade: ${umidade}%<br>
                ☁️ Clima: ${clima}
            `;

            L.marker([lat, lng]).addTo(map).bindPopup(popup).openPopup();
        } else {
            alert("Não foi possível obter dados climáticos para este local.");
        }
    });
}

function error() {
    alert("Não foi possível acessar sua localização 😞");
}


async function buscarClima(lat, lon) {
    try {
        const resposta = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        return await resposta.json();
    } catch (err) {
        console.error("Erro ao buscar clima:", err);
        return null;
    }
}


async function adicionarMarcador(map, lat, lon, nome) {
    const dados = await buscarClima(lat, lon);
    if (dados) {
        const clima = dados.weather[0].description;
        const temp = dados.main.temp;
        const umidade = dados.main.humidity;

        const popup = `
            <b>${nome}</b><br>
            🌡️ Temperatura: ${temp} °C<br>
            💧 Umidade: ${umidade}%<br>
            ☁️ Clima: ${clima}
        `;

        L.marker([lat, lon]).addTo(map).bindPopup(popup);
    }
}
