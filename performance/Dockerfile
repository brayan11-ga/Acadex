FROM python:3.14.8-slim
WORKDIR /suite
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY profiles.py metrics.py locustfile.py ./
ENTRYPOINT ["locust", "-f", "/suite/locustfile.py", "--headless", "--only-summary", "--exit-code-on-error", "0"]
