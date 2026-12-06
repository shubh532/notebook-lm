package com.backend.notebook;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration;

@SpringBootApplication
public class NotebookApplication {

	public static void main(String[] args) {

		System.out.println("Welcome its running......");
		SpringApplication.run(NotebookApplication.class, args);
	}

}
