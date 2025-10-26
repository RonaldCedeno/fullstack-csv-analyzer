#!/bin/bash

set -e

echo "Waiting for PostgreSQL to be ready..."

# Wait for PostgreSQL to be ready
while ! nc -z $POSTGRES_HOST $POSTGRES_PORT; do
  echo "Waiting for PostgreSQL at $POSTGRES_HOST:$POSTGRES_PORT..."
  sleep 1
done

echo "PostgreSQL is ready!"

echo "Waiting for RabbitMQ to be ready..."

# Wait for RabbitMQ to be ready
while ! nc -z $RABBITMQ_HOST 5672; do
  echo "Waiting for RabbitMQ at $RABBITMQ_HOST:5672..."
  sleep 1
done

echo "RabbitMQ is ready!"

# Only run migrations if this is the backend
if [[ "$1" == "daphne"* ]] || [[ "$1" == "gunicorn"* ]]; then
    echo "Running database migrations..."
    python manage.py migrate --noinput

    echo "Creating default admin user..."
    python manage.py create_admin

    if [ "$DEBUG" = "False" ]; then
        echo "Collecting static files..."
        python manage.py collectstatic --noinput --clear
    fi
fi

echo "Starting application..."
exec "$@"
