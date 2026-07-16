FROM eclipse-temurin:17-jre
ARG SERVICE_PORT
WORKDIR /app
COPY target/*.jar app.jar
EXPOSE ${SERVICE_PORT}
ENTRYPOINT ["java", "-jar", "app.jar"]
