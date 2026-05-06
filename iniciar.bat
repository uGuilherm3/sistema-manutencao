@echo off
echo === Sistema de Controle de TI ===
echo.

echo [1/3] Instalando dependencias da raiz...
call npm install
echo.

echo [2/3] Instalando dependencias do backend...
cd backend && call npm install && cd ..
echo.

echo [3/3] Instalando dependencias do frontend...
cd frontend && call npm install && cd ..
echo.

echo Iniciando sistema...
call npm run dev
