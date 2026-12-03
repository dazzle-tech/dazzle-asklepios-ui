#!/bin/sh

envsubst \
  '$BACKEND_BASE_URL $TENANT_ID $TENANT_SECURITY_TOKEN $STIMULSOFT_LICENSE_KEY $STIMULSOFT_DASHBOARD_LICENSE_KEY $IDLE_TIMEOUT_MINUTES $IDLE_WARNING_SECONDS $SOMALUS_BASE_URL' \
  < /usr/share/nginx/html/config.template.js \
  > /usr/share/nginx/html/config.js

node /opt/sql-adapter/scripts/stimulsoft-data-adapter.js &

exec nginx -g 'daemon off;'