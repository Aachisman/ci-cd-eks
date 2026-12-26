# Node.js CI/CD Pipeline: GitHub Actions, Docker Hub, Kubectl & AWS EKS

An automated end-to-end CI/CD pipeline for a Node.js application. On every push or pull request to the `main` branch, GitHub Actions executes end-to-end tests, builds and tags a Docker image, pushes it to Docker Hub, and deploys the updated workload to an Amazon EKS cluster.

---

## Architecture & Pipeline Flow

1. **Trigger:** Code is pushed into the `main` branch.
2. **Test:** GitHub Actions sets up the Node.js environment, installs dependencies, and runs tests.
3. **Build & Push:** Upon passing tests, Docker builds the production image tagged with the Git commit SHA and `latest`, then pushes it to Docker Hub.
4. **Deploy:** GitHub Actions authenticates with AWS, config `kubectl` tool, updates `kubeconfig` for the EKS cluster, and performs a rolling deployment using Kubernetes manifests.

---

## Prerequisites

* **Node.js** (v20+)
* **Docker** & a **Docker Hub** account
* **AWS Account** with an active **Amazon EKS** cluster
* **AWS IAM User/Role** with permissions for `eks:DescribeCluster`
* **GitHub Repository** with Actions enabled

---

## Required GitHub Secrets

Navigate to your GitHub repository **Settings > Secrets and variables > Actions** and add the following secrets:

| Secret Name | Description | Example |
| :--- | :--- | :--- |
| `DOCKERHUB_USERNAME` | Your Docker Hub username | `johndoe` |
| `DOCKERHUB_TOKEN` | Docker Hub Personal Access Token (PAT) | `dckr_pat_xxxxxxxxx` |
| `AWS_ACCESS_KEY_ID` | AWS IAM Access Key ID | `AKIAIOSFODNN7EXAMPLE` |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM Secret Access Key | `wJalrXUtnFEMI/K7MDENG/bPxRfiCY` |
| `AWS_REGION` | AWS region where the EKS cluster is hosted | `us-east-1` |
| `EKS_CLUSTER_NAME` | Name of your target Amazon EKS cluster | `prod-nodejs-cluster` |

---

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # GitHub Actions CI/CD workflow
├── k8s/
|   └── aws/
│          ├── app.yaml  # Kubernetes Deployment manifest and Service(LoadBalancer)
│ 
├── src/                       # Node.js application source code
├── tests/                     # Unit and End-to-End test suites
├── Dockerfile                 # Docker build file
├── package.json
└── README.md
```

---

## Pipeline Stages Explained

### 1. Testing
* Checks out the repository code.
* Installs exact dependencies via `npm ci`.
* Executes the test suite (`npm test`). If any test fails, the pipeline halts immediately before building an image.

### 2. Docker Build & Push
* Authenticates with Docker Hub using `docker/login-action`.
* Builds the container image using the root `Dockerfile`.
* Tags the image with both `latest` and the short commit SHA (`${{ github.sha }}`) for version traceability and easy rollbacks.
* Pushes the tagged images to your Docker Hub repository.

### 3. Deploy to AWS EKS
* Configures AWS credentials using `aws-actions/configure-aws-credentials`.
* Setup kubectl tool
* Updates the local `kubeconfig` file via `aws eks update-kubeconfig`.
* Updates the Kubernetes deployment image to the newly pushed commit SHA tag and waits for the rollout status to complete cleanly (`kubectl rollout status`).

---

## Local Setup & Verification

To test the application and container locally before pushing:

```bash
# Install dependencies
npm ci

# Run end-to-end tests
npm test --if-present

# Build Docker image locally
docker build -t <your-dockerhub-username>/<app-name>:local .

# Run container locally
docker run -p 3000:3000 <your-dockerhub-username>/<app-name>:local
```

---

## Troubleshooting & Rollbacks

* **Check Pod Status on EKS:**
  ```bash
  kubectl get pods -l app=<app-name>
  kubectl logs -f deployment/<deployment-name>
  ```
* **Rollback to Previous Deployment:**
  If a deployment fails health checks on EKS, revert to the previous stable revision:
  ```bash
  kubectl rollout undo deployment/<deployment-name>
  ```
