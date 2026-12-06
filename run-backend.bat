@echo off
title SkillBridge AI Backend
echo ===================================================
echo   Starting SkillBridge AI Backend (Spring Boot)
echo ===================================================
cd /d "%~dp0backend"
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"
".mvn\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run
pause
