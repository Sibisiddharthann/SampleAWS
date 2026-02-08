pipeline {
  agent any

  environment {
    BLOG_APP_DIR = 'E:\\Positka\\Blog_app'
  }

  stages {
    stage('Backend Tests') {
      steps {
        dir("${env.BLOG_APP_DIR}\\backend") {
          bat 'python -m pip install --upgrade pip'
          bat 'python -m pip install -r requirements.txt'
          bat 'python -m pytest -q'
        }
      }
    }

    stage('Frontend Tests') {
      steps {
        dir("${env.BLOG_APP_DIR}\\frontend") {
          bat '''
          @echo off
          set "NPM_CMD="
          if exist "%ProgramFiles%\\nodejs\\npm.cmd" set "NPM_CMD=%ProgramFiles%\\nodejs\\npm.cmd"
          if not defined NPM_CMD if exist "%ProgramFiles(x86)%\\nodejs\\npm.cmd" set "NPM_CMD=%ProgramFiles(x86)%\\nodejs\\npm.cmd"
          if not defined NPM_CMD (
            echo npm not found. Please install Node.js or add npm to PATH.
            exit /b 1
          )
          "%NPM_CMD%" install
          "%NPM_CMD%" test -- --watch=false
          '''
        }
      }
    }

    stage('Build Images') {
      steps {
        dir("${env.BLOG_APP_DIR}") {
          bat 'docker build -t simple-blog-backend:%BUILD_NUMBER% backend'
          bat 'docker build -t simple-blog-frontend:%BUILD_NUMBER% frontend'
        }
      }
    }

    stage('Deploy') {
      steps {
        dir("${env.BLOG_APP_DIR}") {
          bat 'docker compose up -d --build db backend frontend'
        }
      }
    }
  }
}
