FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
COPY src/main/ src/main/
RUN ./mvnw -B -ntp -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/referral-network-0.1.0-SNAPSHOT.jar /app/server.jar
USER 10001:10001
ENV SPRING_PROFILES_ACTIVE=members,hosted
ENTRYPOINT ["java", "-jar", "/app/server.jar"]
