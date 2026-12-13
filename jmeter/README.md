# Testes de carga e stress do MedAgenda (JMeter)

Pasta com os planos do JMeter usados na Parte D do projeto.

## Arquivos

```
jmeter/
├── usuarios.csv          contas usadas pelos usuários virtuais (8 contas, sem admin e sem o Pedro)
├── carga.jmx             teste de carga: 50 usuários, ramp-up 60 s, 5 min
├── stress.jmx            teste de stress: degraus de 50, 100, 200, 400, 600 e 800 usuários (2 min cada) + 3 min com 50
├── resultados/
│   ├── carga.jtl
│   ├── stress.jtl
│   └── docker_stats_stress.txt   uso de CPU e memória dos contêineres durante o stress (a cada ~5 s)
└── relatorios/
    ├── carga/index.html
    └── stress/index.html
```

## O que precisa ter instalado

- Java 21
- Apache JMeter 5.6.3 (usamos em `~/ferramentas/apache-jmeter-5.6.3`)
- Docker com Compose, com o MedAgenda rodando (`docker compose up --build` na pasta do projeto)

Para conferir se a API está no ar: abrir `http://localhost:3000/api/medicos` e ver `{"erro":"Faça login para continuar"}`.

## Como rodar

Antes de cada teste, restaurar os dados na pasta do MedAgenda:

```
docker compose exec api npm run seed
```

Dentro desta pasta (`jmeter/`):

Teste de carga (5 min):

```
~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t carga.jmx -l resultados/carga.jtl -f -e -o relatorios/carga -Jjmeter.reportgenerator.overall_granularity=5000
```

Teste de stress (15 min). Deixar `docker stats` aberto em outro terminal:

```
HEAP="-Xms1g -Xmx4g" ~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t stress.jmx -l resultados/stress.jtl -f -e -o relatorios/stress -Jjmeter.reportgenerator.overall_granularity=10000
```

No Windows é o mesmo comando trocando o caminho por `C:\ferramentas\apache-jmeter-5.6.3\bin\jmeter.bat` e as barras por `\`.

Os relatórios ficam em `relatorios/carga/index.html` e `relatorios/stress/index.html`.

## Observações

- Na nossa máquina já tinha um MongoDB instalado usando a porta 27017, então subimos o Mongo do Docker na 27018 com um arquivo extra do compose (`compose.porta-mongo.yml`, fora desta pasta). O código do MedAgenda não foi alterado e a API continua falando com o Mongo pela rede interna do Docker, então isso não muda o teste.
- No stress aumentamos a memória do JMeter (`HEAP`) para ele não travar com 800 usuários.
- O View Results Tree fica desativado nos dois planos. Ele só serve para depurar com 1 usuário.
