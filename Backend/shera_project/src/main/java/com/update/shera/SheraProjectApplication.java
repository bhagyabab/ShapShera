package com.update.shera;

import org.springframework.ai.vectorstore.s3.autoconfigure.S3VectorStoreAutoConfiguration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.update.shera"})
@EnableAutoConfiguration(exclude = {
        S3VectorStoreAutoConfiguration.class
})
public class SheraProjectApplication {

	public static void main(String[] args) {
		SpringApplication.run(SheraProjectApplication.class, args);
	}

}
