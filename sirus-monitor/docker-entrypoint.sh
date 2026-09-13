#!/bin/sh
set -e

envsubst '$SIRUS_API_URL' < /usr/share/nginx/html/config.js.template > /usr/share/nginx/html/config.js

exec nginx -g 'daemon off;'