FROM node:24-bookworm-slim AS web
WORKDIR /src/Web
COPY Web/package*.json ./
RUN npm ci
COPY Web/ ./
COPY Data/ /src/Data/
COPY Services/ /src/Services/
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Data/ Data/
COPY Services/ Services/
COPY Arena/ Arena/
COPY --from=web /src/Arena/wwwroot/ Arena/wwwroot/
RUN dotnet publish Arena/Arena.csproj -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out/ ./
USER $APP_UID
EXPOSE 8080
CMD ["sh","-c","exec dotnet Arena.dll --urls http://0.0.0.0:${PORT:-8080}"]
