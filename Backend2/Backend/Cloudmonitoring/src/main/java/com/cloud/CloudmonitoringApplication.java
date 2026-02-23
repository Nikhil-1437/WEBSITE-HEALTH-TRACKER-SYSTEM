package com.cloud;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class CloudmonitoringApplication {

	public static void main(String[] args) {
		SpringApplication.run(CloudmonitoringApplication.class, args);
	}

}
