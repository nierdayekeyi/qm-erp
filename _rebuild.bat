@echo off
cd /d C:\Users\Administrator\Desktop\ERP-CRM\app
if exist dist rmdir /s /q dist
if exist node_modules\.vite rmdir /s /q node_modules\.vite
if exist node_modules\.tmp rmdir /s /q node_modules\.tmp
call npm run build
