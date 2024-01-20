FROM mcr.microsoft.com/devcontainers/typescript-node:1-20-bullseye

#update packages
RUN apt-get update && apt-get upgrade -y

#update npm
RUN npm install -g npm@latest

#install nvm
RUN curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash

RUN export NVM_DIR="$([ -z "${XDG_CONFIG_HOME-}" ] && printf %s "${HOME}/.nvm" || printf %s "${XDG_CONFIG_HOME}/nvm")" && \
    sh -c '[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"'

#install node
RUN nvm install --lts

RUN nvm use --lts