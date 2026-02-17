package com.update.shera.config;

import com.update.shera.ml.ModelWrapper;
import com.update.shera.ml.SHERAModelTrainer;
import com.update.shera.ml.SHERAPredictionService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import weka.classifiers.trees.RandomForest;
import weka.core.Instances;
import weka.core.converters.CSVLoader;

import java.io.InputStream;

@Configuration
public class MLConfig {

    // ---------------- MODEL WRAPPER ----------------
    @Bean
    public ModelWrapper modelWrapper() throws Exception {
        // Load CSV from resources for structure
        InputStream inputStream = getClass().getClassLoader().getResourceAsStream("data/cloud_metrics.csv");
        if (inputStream == null) {
            throw new RuntimeException("CSV file not found in resources: data/cloud_metrics.csv");
        }

        CSVLoader loader = new CSVLoader();
        loader.setSource(inputStream);
        Instances structure = loader.getDataSet();
        structure.setClassIndex(structure.numAttributes() - 1); // last attribute is class

        // Train RandomForest model using SHERAModelTrainer
        RandomForest rfModel = SHERAModelTrainer.trainModel();

        return new ModelWrapper(rfModel, structure);
    }


}
