package com.update.shera.ml;

import weka.classifiers.trees.RandomForest;
import weka.core.Instances;
import weka.core.converters.CSVLoader;

import java.io.InputStream;

public class SHERAModelTrainer {

    public static RandomForest trainModel() throws Exception {
        CSVLoader loader = new CSVLoader();

        // Load file from classpath
        InputStream inputStream = SHERAModelTrainer.class
                .getClassLoader()
                .getResourceAsStream("data/cloud_metrics.csv");

        if (inputStream == null) {
            throw new RuntimeException("CSV file not found in resources: data/cloud_metrics.csv");
        }

        loader.setSource(inputStream);
        Instances data = loader.getDataSet();
        data.setClassIndex(data.numAttributes() - 1);

        RandomForest model = new RandomForest();
        model.setNumIterations(100);
        model.buildClassifier(data);

        return model;
    }
}
