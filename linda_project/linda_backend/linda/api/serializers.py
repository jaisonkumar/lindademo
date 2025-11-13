from rest_framework import serializers

class QuerySerializer(serializers.Serializer):
    question = serializers.CharField()
    data = serializers.JSONField()

class RecommendSerializer(serializers.Serializer):
    data = serializers.JSONField()
    target_col = serializers.CharField()
