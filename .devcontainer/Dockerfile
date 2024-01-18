FROM mcr.microsoft.com/devcontainers/base:alpine-3.19

RUN sudo apk --update add git cmake make g++

WORKDIR /home/vscode

#Checking if oatpp is already installed
RUN if [ ! -d '/home/vscode/oatpp' ]; then \
    git clone https://github.com/oatpp/oatpp.git /home/vscode/oatpp; \
    fi

#Create build directory
RUN mkdir -p build && cd build

#Running cmake and make if oatpp is not installed
RUN if [ ! -f '/usr/local/bin/oatpp' ]; then \
    cmake .. && \
    make install; \
    fi

#clean up
RUN rm -rf /home/vscode/oatpp /var/cache/apk/*

