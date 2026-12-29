package com.referralnetwork.network;

import java.util.List;
import java.util.stream.Stream;

/** Server-owned stage lists shared by reads, downloads, capacity and transitions. */
public final class Stages {
    private Stages() {}
    static final List<String> REVIEW = List.of("delivered","screening","shortlisted","interview","offer");
    static final List<String> ACTIVE = Stream.concat(
        Stream.of("requested","accepted","handoff","invited","routing","proposed"), REVIEW.stream()).toList();
    static final String REVIEW_SQL = "('" + String.join("','",REVIEW) + "')";
    public static final String ACTIVE_SQL = "('" + String.join("','",ACTIVE) + "')";
}
