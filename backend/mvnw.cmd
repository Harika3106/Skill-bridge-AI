@REM ----------------------------------------------------------------------------
@REM Maven Start Up Batch script for Windows
@REM ----------------------------------------------------------------------------

@if "%KEYS_DEBUG%" == "" @echo off
@setlocal

set ERROR_CODE=0

@REM set HOME = JAVA_HOME if set, otherwise try to find java
if not "%JAVA_HOME%" == "" goto findJavaFromJavaHome

:findJavaFromPath
set JAVA_EXE=java.exe
%JAVA_EXE% -version >NUL 2>&1
if "%ERRORLEVEL%" == "0" goto init

echo.
echo ERROR: JAVA_HOME is not set and no 'java' command could be found in your PATH.
echo Please set the JAVA_HOME variable in your environment to match the
echo location of your Java installation.
echo.
goto error

:findJavaFromJavaHome
set JAVA_EXE="%JAVA_HOME%\bin\java.exe"
if exist %JAVA_EXE% goto init

echo.
echo ERROR: JAVA_HOME is set to an invalid directory.
echo JAVA_HOME = "%JAVA_HOME%"
echo Please set the JAVA_HOME variable in your environment to match the
echo location of your Java installation.
echo.
goto error

:init
@REM Find the project base dir
set MAVEN_PROJECTBASEDIR=%~dp0
if "%MAVEN_PROJECTBASEDIR:~-1%"=="\" set MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%

set WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
set WRAPPER_PROPERTIES="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.properties"

if exist "%MAVEN_PROJECTBASEDIR%\.mvn\apache-maven-3.9.9\bin\mvn.cmd" (
    "%MAVEN_PROJECTBASEDIR%\.mvn\apache-maven-3.9.9\bin\mvn.cmd" %*
    goto end
)

@REM Download Maven automatically if missing
powershell -Command "& { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $mvnUrl = 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip'; $zipPath = '$env:TEMP\apache-maven.zip'; $targetDir = '$env:USERPROFILE\.m2\wrapper\dists\apache-maven-3.9.9'; if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Force -Path $targetDir | Out-Null; Write-Host 'Downloading Maven automatically...'; Invoke-WebRequest -Uri $mvnUrl -OutFile $zipPath; Expand-Archive -Path $zipPath -DestinationPath $targetDir -Force; Remove-Item $zipPath -ErrorAction SilentlyContinue } }" >NUL 2>&1

for /d %%D in ("%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9\*apache-maven*") do set MAVEN_HOME=%%D

if exist "%MAVEN_HOME%\bin\mvn.cmd" (
    "%MAVEN_HOME%\bin\mvn.cmd" %*
    goto end
)

echo ERROR: Could not locate Maven automatically. Please install Maven or run via IDE.
goto error

:error
set ERROR_CODE=1

:end
@endlocal & exit /B %ERROR_CODE%
