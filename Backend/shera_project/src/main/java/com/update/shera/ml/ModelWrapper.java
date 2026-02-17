package com.update.shera.ml;

import weka.classifiers.trees.RandomForest;
import weka.core.Instances;

public class ModelWrapper {

    private final RandomForest model;
    private final Instances structure;

    public ModelWrapper(RandomForest model, Instances structure) {
        this.model = model;
        this.structure = structure;
    }

    public RandomForest getModel() {
        return model;
    }

    public Instances getStructure() {
        return structure;
    }
}
