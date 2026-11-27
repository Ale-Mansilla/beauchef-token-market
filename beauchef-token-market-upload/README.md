# Intercambio Beauchef

Prototipo de intercambio de apuntes y tutorías entre estudiantes del Plan Común de Ingeniería de Beauchef. Las ofertas y los canjes se registran en Avalanche Fuji; el AVAX de Fuji es de prueba y no tiene valor real.

## Contrato

- Red: Avalanche Fuji C-Chain (Chain ID `43113`)
- Dirección: `0x9D0de22186aF3aC49f14930352605AAe8DeE275C`
- [Contrato en Snowtrace](https://testnet.snowtrace.io/address/0x9D0de22186aF3aC49f14930352605AAe8DeE275C)
- [Transacción de despliegue](https://testnet.snowtrace.io/tx/0x0631e2e59a79855fe7af7f09ccc080b1c401a48e69ea75fde60fcd849841e617)
- [Oferta de demostración](https://testnet.snowtrace.io/tx/0x1f183d02fa824644d3c4702bda5e27ddedc0ddc65f005a59f73cba065a53abbf)

La demo permite publicar ofertas con una descripción y un precio en AVAX de prueba, y canjear ofertas pagando ese precio. Los materiales se describen en la oferta; este prototipo no carga archivos PDF.

## Ejecutar localmente

Requisitos: Node.js 22.13 o posterior y npm.

### Contrato y pruebas

Desde la raíz del repositorio:

```powershell
npm install
npm test
```

### Demo web

```powershell
Set-Location web
npm install
npm run dev
```

Abre `http://localhost:3000`. La dirección del contrato y el Chain ID están en `web/.env.local`, que se excluye del repositorio. Si cambias el contrato, actualiza `NEXT_PUBLIC_CONTRACT_ADDRESS` allí y en las variables de entorno del hosting.

## Seguridad y alcance

Usa una wallet exclusiva de pruebas y AVAX de Fuji. Nunca publiques claves privadas o frases semilla. El contrato paga al vendedor al canjear, pero no puede comprobar que luego se realice una tutoría o se entregue un material.
