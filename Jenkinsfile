pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    // Configure these in Jenkins (job config or Manage Jenkins > System)
    environment {
        DEPLOY_HOST        = 'your-server-ip-or-domain'
        DEPLOY_USER        = 'deploy'
        SSH_CREDENTIALS_ID = 'deploy-server-ssh-key'      // Jenkins SSH private key credential ID
        REMOTE_APP_DIR     = '/opt/wax-and-wane'
        BACKEND_SERVICE    = 'wax-and-wane-backend'       // systemd service name
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build frontend') {
            steps {
                dir('frontend') {
                    // Same origin as backend (nginx proxies /api) so leave VITE_API_URL empty
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('Deploy backend') {
            steps {
                sshagent(credentials: ["${SSH_CREDENTIALS_ID}"]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${DEPLOY_USER}@${DEPLOY_HOST} '
                            mkdir -p ${REMOTE_APP_DIR}/backend
                        '
                        rsync -az --delete \
                            --exclude 'store.db' \
                            --exclude '__pycache__' \
                            backend/ ${DEPLOY_USER}@${DEPLOY_HOST}:${REMOTE_APP_DIR}/backend/

                        ssh -o StrictHostKeyChecking=no ${DEPLOY_USER}@${DEPLOY_HOST} '
                            cd ${REMOTE_APP_DIR}/backend &&
                            python3 -m venv venv --clear &&
                            ./venv/bin/pip install --quiet -r requirements.txt &&
                            sudo systemctl restart ${BACKEND_SERVICE}
                        '
                    """
                }
            }
        }

        stage('Deploy frontend') {
            steps {
                sshagent(credentials: ["${SSH_CREDENTIALS_ID}"]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${DEPLOY_USER}@${DEPLOY_HOST} '
                            mkdir -p ${REMOTE_APP_DIR}/frontend-dist
                        '
                        rsync -az --delete frontend/dist/ ${DEPLOY_USER}@${DEPLOY_HOST}:${REMOTE_APP_DIR}/frontend-dist/
                    """
                }
            }
        }

        stage('Health check') {
            steps {
                sh """
                    sleep 3
                    curl -sf http://${DEPLOY_HOST}/api/products > /dev/null && echo "Backend OK"
                    curl -sf http://${DEPLOY_HOST}/ > /dev/null && echo "Frontend OK"
                """
            }
        }
    }

    post {
        success {
            echo "Deployed to http://${DEPLOY_HOST}"
        }
        failure {
            echo "Deploy failed - check backend service logs: ssh ${DEPLOY_USER}@${DEPLOY_HOST} 'sudo journalctl -u ${BACKEND_SERVICE} -n 50'"
        }
    }
}
